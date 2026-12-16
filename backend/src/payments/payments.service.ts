import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cashfree, CFEnvironment } from 'cashfree-pg';
import { randomUUID } from 'crypto';
import { Payment, PaymentDocument } from './entities/payment.entity';
import { CreateBuyPaymentDto } from './dto/payment.dto';
import { InvestmentsService } from '../investments/investments.service';
import { PaymentStatus, TransactionType } from '../common/enums';
import { User } from '../users/entities/user.entity';
import { Property } from '../properties/entities/property.entity';
import { getDocId } from '../common/mongoose/document-id';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private readonly cashfree: Cashfree | null;
  private readonly isMockMode: boolean;

  constructor(
    @InjectModel(Payment.name)
    private readonly paymentsModel: Model<PaymentDocument>,
    private readonly investmentsService: InvestmentsService,
    private readonly configService: ConfigService,
  ) {
    const appId = this.configService.get<string>('CASHFREE_APP_ID', '');
    const secret = this.configService.get<string>('CASHFREE_SECRET_KEY', '');
    const envName = this.configService.get<string>('CASHFREE_ENV', 'sandbox');

    this.isMockMode =
      !appId ||
      !secret ||
      appId.startsWith('TEST_') ||
      secret.startsWith('TEST_');

    if (!this.isMockMode) {
      this.cashfree = new Cashfree(
        envName === 'production'
          ? CFEnvironment.PRODUCTION
          : CFEnvironment.SANDBOX,
        appId,
        secret,
      );
    } else {
      this.cashfree = null;
      this.logger.warn(
        'Cashfree running in MOCK mode. Set real CASHFREE_APP_ID / CASHFREE_SECRET_KEY for live payments.',
      );
    }
  }

  async createBuyOrder(user: User, dto: CreateBuyPaymentDto) {
    const { property, ownershipPercent } =
      await this.investmentsService.validateBuyIntent(
        dto.propertyId,
        dto.amount,
      );

    const orderId = `PS_${Date.now()}_${randomUUID().slice(0, 8)}`;
    const frontendUrl = this.configService.get<string>(
      'FRONTEND_URL',
      'http://localhost:3000',
    );
    const mobileReturn = this.configService.get<string>(
      'MOBILE_RETURN_URL',
      'propertystock://payment-return',
    );
    const returnUrl =
      dto.platform === 'mobile'
        ? `${mobileReturn}?order_id={order_id}`
        : `${frontendUrl}/payments/return?order_id={order_id}`;

    let paymentSessionId = `mock_session_${orderId}`;
    let cashfreePaymentId: string | undefined;

    if (!this.isMockMode && this.cashfree) {
      try {
        const response = await this.cashfree.PGCreateOrder({
          order_id: orderId,
          order_amount: dto.amount,
          order_currency: 'INR',
          customer_details: {
            customer_id: user.id.replace(/-/g, '').slice(0, 40),
            customer_email: user.email,
            customer_phone: user.phone || '9999999999',
            customer_name: user.name,
          },
          order_meta: {
            return_url: returnUrl,
          },
          order_note: `Fractional investment in ${property.title}`,
        });

        paymentSessionId = response.data.payment_session_id || paymentSessionId;
        cashfreePaymentId = response.data.cf_order_id
          ? String(response.data.cf_order_id)
          : undefined;
      } catch (error: unknown) {
        const message =
          (error as { response?: { data?: { message?: string } } })?.response
            ?.data?.message || 'Failed to create Cashfree order';
        this.logger.error(message);
        throw new BadRequestException(message);
      }
    }

    const payment = await this.paymentsModel.create({
      userId: user.id,
      propertyId: dto.propertyId,
      type: TransactionType.BUY,
      amount: dto.amount.toFixed(2),
      status: PaymentStatus.PENDING,
      orderId,
      cashfreePaymentId,
      paymentSessionId,
      metadata: {
        ownershipPercent,
        propertyTitle: property.title,
        mock: this.isMockMode,
        platform: dto.platform ?? 'web',
      },
    });

    const savedPayment = this.toPayment(payment);
    const investment = await this.investmentsService.createPendingInvestment(
      user.id,
      dto.propertyId,
      dto.amount,
      savedPayment.id,
    );

    payment.investmentId = investment.id;
    await payment.save();
    savedPayment.investmentId = investment.id;

    const envName = this.configService.get<string>('CASHFREE_ENV', 'sandbox');
    const checkoutHost =
      envName === 'production'
        ? 'https://payments.cashfree.com'
        : 'https://sandbox.cashfree.com';
    const checkoutUrl = this.isMockMode
      ? undefined
      : `${checkoutHost}/pg/view/sessions/checkout?session_id=${encodeURIComponent(paymentSessionId)}`;

    return {
      paymentId: savedPayment.id,
      orderId,
      paymentSessionId,
      checkoutUrl,
      amount: dto.amount,
      currency: 'INR',
      ownershipPercent,
      mockMode: this.isMockMode,
      property: {
        id: property.id,
        title: property.title,
        totalValue: property.totalValue,
      },
    };
  }

  async verifyOrder(orderId: string, userId?: string) {
    const payment = await this.paymentsModel.findOne({ orderId }).exec();
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    if (userId && payment.userId !== userId) {
      throw new BadRequestException('Payment does not belong to this user');
    }

    if (payment.status === PaymentStatus.SUCCESS) {
      return this.toPaymentResponse(this.toPayment(payment));
    }

    let paid = false;

    if (this.isMockMode) {
      paid = true;
    } else if (this.cashfree) {
      try {
        const response = await this.cashfree.PGFetchOrder(orderId);
        const orderStatus = response.data.order_status;
        paid = orderStatus === 'PAID';
        if (response.data.cf_order_id) {
          payment.cashfreePaymentId = String(response.data.cf_order_id);
        }
      } catch (error: unknown) {
        const message =
          (error as { response?: { data?: { message?: string } } })?.response
            ?.data?.message || 'Failed to verify payment';
        throw new BadRequestException(message);
      }
    }

    if (paid) {
      payment.status = PaymentStatus.SUCCESS;
      await payment.save();
      if (payment.investmentId) {
        await this.investmentsService.activateInvestment(payment.investmentId);
      }
    } else {
      payment.status = PaymentStatus.FAILED;
      await payment.save();
      if (payment.investmentId) {
        await this.investmentsService.cancelPending(payment.investmentId);
      }
    }

    return this.toPaymentResponse(this.toPayment(payment));
  }

  async mockComplete(orderId: string, userId: string) {
    if (!this.isMockMode) {
      throw new BadRequestException(
        'Mock complete is only available in sandbox mock mode',
      );
    }
    return this.verifyOrder(orderId, userId);
  }

  async findMine(userId: string) {
    const payments = await this.paymentsModel
      .find({ userId })
      .populate('propertyId')
      .sort({ createdAt: -1 })
      .exec();
    return payments.map((p) => this.toPayment(p, true));
  }

  private toPaymentResponse(payment: Payment) {
    return {
      id: payment.id,
      orderId: payment.orderId,
      status: payment.status,
      amount: payment.amount,
      propertyId: payment.propertyId,
      investmentId: payment.investmentId,
      paymentSessionId: payment.paymentSessionId,
      mockMode: this.isMockMode,
    };
  }

  private toPayment(doc: PaymentDocument, mapProperty = false): Payment {
    const plain = doc.toObject() as Payment & { propertyId?: unknown };
    plain.id = getDocId(doc);
    if (mapProperty && plain.propertyId && typeof plain.propertyId === 'object') {
      plain.property = plain.propertyId as Property;
      plain.propertyId = getDocId(plain.property as Property);
    }
    return plain;
  }
}

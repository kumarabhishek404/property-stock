import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { randomUUID } from 'crypto';
import { UsersService } from '../users/users.service';
import { Property, PropertyDocument } from '../properties/entities/property.entity';
import {
  Investment,
  InvestmentDocument,
} from '../investments/entities/investment.entity';
import { Payment, PaymentDocument } from '../payments/entities/payment.entity';
import {
  ListingRequest,
  ListingRequestDocument,
} from '../listing-requests/entities/listing-request.entity';
import {
  InvestmentStatus,
  ListingRequestStatus,
  PaymentStatus,
  PropertyStatus,
  PropertyType,
  TransactionType,
  UserRole,
} from '../common/enums';
import { LAND_IMAGES } from '../properties/properties.seed';
import { getDocId } from '../common/mongoose/document-id';

@Injectable()
export class DemoSeed {
  private readonly logger = new Logger(DemoSeed.name);

  constructor(
    private readonly usersService: UsersService,
    @InjectModel(Property.name)
    private readonly propertiesModel: Model<PropertyDocument>,
    @InjectModel(Investment.name)
    private readonly investmentsModel: Model<InvestmentDocument>,
    @InjectModel(Payment.name)
    private readonly paymentsModel: Model<PaymentDocument>,
    @InjectModel(ListingRequest.name)
    private readonly listingRequestsModel: Model<ListingRequestDocument>,
  ) {}

  async seedDemoUser() {
    const email = 'user@propertystock.com';
    let user = await this.usersService.findByEmail(email);

    if (!user) {
      user = await this.usersService.create({
        name: 'Aarav Mehta',
        email,
        password: 'User@123',
        phone: '9876543210',
        role: UserRole.USER,
      });
      this.logger.log('Created demo user Aarav Mehta');
    }

    await this.listingRequestsModel
      .deleteOne({
        requestedById: user.id,
        title: 'Lakeview Apartments, Powai',
      })
      .exec();

    const plotRequestTitle = 'Survey Plot, Karjat Hills';
    const existingRequest = await this.listingRequestsModel
      .findOne({
        requestedById: user.id,
        title: plotRequestTitle,
      })
      .exec();

    if (!existingRequest) {
      await this.listingRequestsModel.create({
        requestedById: user.id,
        title: plotRequestTitle,
        description:
          'NA-convertible hillside survey plot near Karjat with clear approach road. Submitted for admin review — pure jameen/plot inventory, not a flat tower.',
        type: PropertyType.LAND,
        city: 'Karjat',
        state: 'Maharashtra',
        address: 'Kondivade Road belt',
        pincode: '410201',
        totalValue: '7200000.00',
        minInvestment: '20000.00',
        expectedReturnPercent: '12.50',
        images: [
          LAND_IMAGES.rollingHills,
          LAND_IMAGES.mountainLand,
          LAND_IMAGES.openField,
        ],
        areaSqft: '9600.00',
        amenities: [
          'Survey number ready',
          'Approach road',
          'Scenic belt',
          'Clear boundaries',
        ],
        status: ListingRequestStatus.PENDING,
      });
      this.logger.log(`Seeded demo pending listing request: ${plotRequestTitle}`);
    }

    const listedProps = await this.propertiesModel
      .find({ status: PropertyStatus.LISTED })
      .sort({ createdAt: 1 })
      .exec();

    const investTargets = listedProps.slice(0, 2);

    for (const [idx, propertyDoc] of investTargets.entries()) {
      const propertyId = getDocId(propertyDoc);
      const existing = await this.investmentsModel
        .findOne({
          userId: user.id,
          propertyId,
          status: InvestmentStatus.ACTIVE,
        })
        .exec();
      if (existing) continue;

      const amount = idx === 0 ? 150000 : 100000;
      const total = Number(propertyDoc.totalValue);
      const ownershipPercent = ((amount / total) * 100).toFixed(6);
      const orderId = `PS_DEMO_${Date.now()}_${randomUUID().slice(0, 6)}`;

      const payment = await this.paymentsModel.create({
        userId: user.id,
        propertyId,
        type: TransactionType.BUY,
        amount: amount.toFixed(2),
        status: PaymentStatus.SUCCESS,
        orderId,
        paymentSessionId: `demo_session_${orderId}`,
        metadata: {
          demo: true,
          ownershipPercent: Number(ownershipPercent),
          propertyTitle: propertyDoc.title,
        },
      });

      const investment = await this.investmentsModel.create({
        userId: user.id,
        propertyId,
        amount: amount.toFixed(2),
        ownershipPercent,
        status: InvestmentStatus.ACTIVE,
        paymentId: getDocId(payment),
      });

      payment.investmentId = getDocId(investment);
      await payment.save();

      const available = Math.max(0, Number(propertyDoc.availableValue) - amount);
      propertyDoc.availableValue = available.toFixed(2);
      if (available === 0) propertyDoc.status = PropertyStatus.FULLY_FUNDED;
      await propertyDoc.save();

      this.logger.log(
        `Seeded demo investment of ₹${amount} in ${propertyDoc.title}`,
      );
    }

    this.logger.log('Demo user ready → user@propertystock.com / User@123');
  }
}

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Investment, InvestmentDocument } from './entities/investment.entity';
import { PropertiesService } from '../properties/properties.service';
import { InvestmentStatus, PropertyStatus } from '../common/enums';
import { User } from '../users/entities/user.entity';
import { Property } from '../properties/entities/property.entity';
import { getDocId } from '../common/mongoose/document-id';

@Injectable()
export class InvestmentsService {
  constructor(
    @InjectModel(Investment.name)
    private readonly investmentsModel: Model<InvestmentDocument>,
    private readonly propertiesService: PropertiesService,
  ) {}

  async validateBuyIntent(propertyId: string, amount: number) {
    const property = await this.propertiesService.findById(propertyId);

    if (
      ![PropertyStatus.LISTED, PropertyStatus.FULLY_FUNDED].includes(
        property.status,
      )
    ) {
      throw new BadRequestException('Property is not available for investment');
    }

    if (property.status === PropertyStatus.FULLY_FUNDED) {
      throw new BadRequestException('Property is fully funded');
    }

    const minInvestment = Number(property.minInvestment);
    const available = Number(property.availableValue);

    if (amount < minInvestment) {
      throw new BadRequestException(
        `Minimum investment is ₹${minInvestment.toLocaleString('en-IN')}`,
      );
    }

    if (amount > available) {
      throw new BadRequestException(
        `Only ₹${available.toLocaleString('en-IN')} is available`,
      );
    }

    const ownershipPercent = (amount / Number(property.totalValue)) * 100;

    return { property, ownershipPercent };
  }

  async createPendingInvestment(
    userId: string,
    propertyId: string,
    amount: number,
    paymentId: string,
  ): Promise<Investment> {
    const { ownershipPercent } = await this.validateBuyIntent(
      propertyId,
      amount,
    );

    const investment = await this.investmentsModel.create({
      userId,
      propertyId,
      amount: amount.toFixed(2),
      ownershipPercent: ownershipPercent.toFixed(6),
      status: InvestmentStatus.PENDING,
      paymentId,
    });

    return this.toInvestment(investment);
  }

  async activateInvestment(investmentId: string): Promise<Investment> {
    const investment = await this.investmentsModel.findById(investmentId).exec();
    if (!investment) {
      throw new NotFoundException('Investment not found');
    }

    investment.status = InvestmentStatus.ACTIVE;
    await investment.save();
    await this.propertiesService.adjustAvailableValue(
      investment.propertyId,
      -Number(investment.amount),
    );
    return this.toInvestment(investment);
  }

  async cancelPending(investmentId: string): Promise<void> {
    const investment = await this.investmentsModel.findById(investmentId).exec();
    if (!investment || investment.status !== InvestmentStatus.PENDING) return;
    investment.status = InvestmentStatus.CANCELLED;
    await investment.save();
  }

  async findMyInvestments(userId: string): Promise<Investment[]> {
    const investments = await this.investmentsModel
      .find({ userId })
      .populate('propertyId')
      .sort({ createdAt: -1 })
      .exec();
    return investments.map((i) => this.toInvestment(i, true));
  }

  async findByIdForUser(id: string, userId: string): Promise<Investment> {
    const investment = await this.investmentsModel
      .findOne({ _id: id, userId })
      .populate('propertyId')
      .exec();
    if (!investment) {
      throw new NotFoundException('Investment not found');
    }
    return this.toInvestment(investment, true);
  }

  async sellPartial(
    investmentId: string,
    user: User,
    sellAmount: number,
  ): Promise<Investment> {
    const investment = await this.findByIdForUser(investmentId, user.id);

    if (investment.status !== InvestmentStatus.ACTIVE) {
      throw new BadRequestException('Only active investments can be sold');
    }

    const currentAmount = Number(investment.amount);
    if (sellAmount > currentAmount) {
      throw new BadRequestException('Sell amount exceeds your holding');
    }

    const property = await this.propertiesService.findById(
      investment.propertyId,
    );
    const remaining = currentAmount - sellAmount;

    if (remaining === 0) {
      investment.amount = '0.00';
      investment.ownershipPercent = '0.000000';
      investment.status = InvestmentStatus.SOLD;
    } else {
      investment.amount = remaining.toFixed(2);
      investment.ownershipPercent = (
        (remaining / Number(property.totalValue)) *
        100
      ).toFixed(6);
    }

    await this.investmentsModel
      .findByIdAndUpdate(investmentId, {
        amount: investment.amount,
        ownershipPercent: investment.ownershipPercent,
        status: investment.status,
      })
      .exec();

    await this.propertiesService.adjustAvailableValue(
      investment.propertyId,
      sellAmount,
    );

    return this.findByIdForUser(investmentId, user.id);
  }

  async portfolioSummary(userId: string) {
    const investments = await this.findMyInvestments(userId);
    const active = investments.filter(
      (i) => i.status === InvestmentStatus.ACTIVE,
    );

    const totalInvested = active.reduce((sum, i) => sum + Number(i.amount), 0);
    const expectedAnnualReturn = active.reduce((sum, i) => {
      const rate = Number(i.property?.expectedReturnPercent ?? 0);
      return sum + (Number(i.amount) * rate) / 100;
    }, 0);

    return {
      holdingsCount: active.length,
      totalInvested,
      expectedAnnualReturn,
      investments,
    };
  }

  calculateProfitShare(
    ownershipPercent: number,
    propertyProfit: number,
  ): number {
    return (ownershipPercent / 100) * propertyProfit;
  }

  private toInvestment(
    doc: InvestmentDocument,
    mapProperty = false,
  ): Investment {
    const plain = doc.toObject() as Investment & { propertyId?: unknown };
    plain.id = getDocId(doc);
    if (mapProperty && plain.propertyId && typeof plain.propertyId === 'object') {
      plain.property = plain.propertyId as Property;
      plain.propertyId = getDocId(plain.property as Property);
    }
    return plain;
  }
}

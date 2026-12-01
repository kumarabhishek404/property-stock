import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Investment } from './entities/investment.entity';
import { PropertiesService } from '../properties/properties.service';
import { InvestmentStatus, PropertyStatus } from '../common/enums';
import { User } from '../users/entities/user.entity';

@Injectable()
export class InvestmentsService {
  constructor(
    @InjectRepository(Investment)
    private readonly investmentsRepo: Repository<Investment>,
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

    const investment = this.investmentsRepo.create({
      userId,
      propertyId,
      amount: amount.toFixed(2),
      ownershipPercent: ownershipPercent.toFixed(6),
      status: InvestmentStatus.PENDING,
      paymentId,
    });

    return this.investmentsRepo.save(investment);
  }

  async activateInvestment(investmentId: string): Promise<Investment> {
    const investment = await this.investmentsRepo.findOne({
      where: { id: investmentId },
    });
    if (!investment) {
      throw new NotFoundException('Investment not found');
    }

    investment.status = InvestmentStatus.ACTIVE;
    await this.investmentsRepo.save(investment);
    await this.propertiesService.adjustAvailableValue(
      investment.propertyId,
      -Number(investment.amount),
    );
    return investment;
  }

  async cancelPending(investmentId: string): Promise<void> {
    const investment = await this.investmentsRepo.findOne({
      where: { id: investmentId },
    });
    if (!investment || investment.status !== InvestmentStatus.PENDING) return;
    investment.status = InvestmentStatus.CANCELLED;
    await this.investmentsRepo.save(investment);
  }

  async findMyInvestments(userId: string): Promise<Investment[]> {
    return this.investmentsRepo.find({
      where: { userId },
      relations: ['property'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByIdForUser(id: string, userId: string): Promise<Investment> {
    const investment = await this.investmentsRepo.findOne({
      where: { id, userId },
      relations: ['property'],
    });
    if (!investment) {
      throw new NotFoundException('Investment not found');
    }
    return investment;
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

    await this.investmentsRepo.save(investment);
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

  /**
   * Profit share for an investment relative to full property return.
   * Example: property 50L, invest 1L, property earns 5L profit → investor gets 10% of 5L = 50k
   */
  calculateProfitShare(
    ownershipPercent: number,
    propertyProfit: number,
  ): number {
    return (ownershipPercent / 100) * propertyProfit;
  }
}

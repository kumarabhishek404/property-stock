import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { UsersService } from '../users/users.service';
import { Property } from '../properties/entities/property.entity';
import { Investment } from '../investments/entities/investment.entity';
import { Payment } from '../payments/entities/payment.entity';
import { ListingRequest } from '../listing-requests/entities/listing-request.entity';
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

@Injectable()
export class DemoSeed {
  private readonly logger = new Logger(DemoSeed.name);

  constructor(
    private readonly usersService: UsersService,
    @InjectRepository(Property)
    private readonly propertiesRepo: Repository<Property>,
    @InjectRepository(Investment)
    private readonly investmentsRepo: Repository<Investment>,
    @InjectRepository(Payment)
    private readonly paymentsRepo: Repository<Payment>,
    @InjectRepository(ListingRequest)
    private readonly listingRequestsRepo: Repository<ListingRequest>,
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

    // Retire apartment-style demo request if present
    const legacyRequest = await this.listingRequestsRepo.findOne({
      where: {
        requestedById: user.id,
        title: 'Lakeview Apartments, Powai',
      },
    });
    if (legacyRequest) {
      await this.listingRequestsRepo.remove(legacyRequest);
      this.logger.log('Removed legacy apartment listing request');
    }

    const plotRequestTitle = 'Survey Plot, Karjat Hills';
    const existingRequest = await this.listingRequestsRepo.findOne({
      where: {
        requestedById: user.id,
        title: plotRequestTitle,
      },
    });

    if (!existingRequest) {
      await this.listingRequestsRepo.save(
        this.listingRequestsRepo.create({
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
        }),
      );
      this.logger.log(`Seeded demo pending listing request: ${plotRequestTitle}`);
    }

    const listedProps = await this.propertiesRepo.find({
      where: { status: PropertyStatus.LISTED },
      order: { createdAt: 'ASC' },
    });

    const investTargets = listedProps.slice(0, 2);

    for (const [idx, property] of investTargets.entries()) {
      const existing = await this.investmentsRepo.findOne({
        where: {
          userId: user.id,
          propertyId: property.id,
          status: InvestmentStatus.ACTIVE,
        },
      });
      if (existing) continue;

      const amount = idx === 0 ? 150000 : 100000;
      const total = Number(property.totalValue);
      const ownershipPercent = ((amount / total) * 100).toFixed(6);
      const orderId = `PS_DEMO_${Date.now()}_${randomUUID().slice(0, 6)}`;

      const payment = await this.paymentsRepo.save(
        this.paymentsRepo.create({
          userId: user.id,
          propertyId: property.id,
          type: TransactionType.BUY,
          amount: amount.toFixed(2),
          status: PaymentStatus.SUCCESS,
          orderId,
          paymentSessionId: `demo_session_${orderId}`,
          metadata: {
            demo: true,
            ownershipPercent: Number(ownershipPercent),
            propertyTitle: property.title,
          },
        }),
      );

      const investment = await this.investmentsRepo.save(
        this.investmentsRepo.create({
          userId: user.id,
          propertyId: property.id,
          amount: amount.toFixed(2),
          ownershipPercent,
          status: InvestmentStatus.ACTIVE,
          paymentId: payment.id,
        }),
      );

      payment.investmentId = investment.id;
      await this.paymentsRepo.save(payment);

      const available = Math.max(0, Number(property.availableValue) - amount);
      property.availableValue = available.toFixed(2);
      if (available === 0) property.status = PropertyStatus.FULLY_FUNDED;
      await this.propertiesRepo.save(property);

      this.logger.log(
        `Seeded demo investment of ₹${amount} in ${property.title}`,
      );
    }

    this.logger.log('Demo user ready → user@propertystock.com / User@123');
  }
}

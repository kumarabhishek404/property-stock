import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DemoSeed } from './demo.seed';
import { UsersModule } from '../users/users.module';
import { Property, PropertySchema } from '../properties/entities/property.entity';
import {
  Investment,
  InvestmentSchema,
} from '../investments/entities/investment.entity';
import { Payment, PaymentSchema } from '../payments/entities/payment.entity';
import {
  ListingRequest,
  ListingRequestSchema,
} from '../listing-requests/entities/listing-request.entity';

@Module({
  imports: [
    UsersModule,
    MongooseModule.forFeature([
      { name: Property.name, schema: PropertySchema },
      { name: Investment.name, schema: InvestmentSchema },
      { name: Payment.name, schema: PaymentSchema },
      { name: ListingRequest.name, schema: ListingRequestSchema },
    ]),
  ],
  providers: [DemoSeed],
  exports: [DemoSeed],
})
export class DemoModule {}

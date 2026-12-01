import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DemoSeed } from './demo.seed';
import { UsersModule } from '../users/users.module';
import { Property } from '../properties/entities/property.entity';
import { Investment } from '../investments/entities/investment.entity';
import { Payment } from '../payments/entities/payment.entity';
import { ListingRequest } from '../listing-requests/entities/listing-request.entity';

@Module({
  imports: [
    UsersModule,
    TypeOrmModule.forFeature([Property, Investment, Payment, ListingRequest]),
  ],
  providers: [DemoSeed],
  exports: [DemoSeed],
})
export class DemoModule {}

import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DemoSeed } from './demo.seed';
import { JwbDemoSeed } from './jwb-demo.seed';
import { UsersModule } from '../users/users.module';
import { Property, PropertySchema } from '../properties/entities/property.entity';
import {
  Investment,
  InvestmentSchema,
} from '../investments/entities/investment.entity';
import {
  ListingRequest,
  ListingRequestSchema,
} from '../listing-requests/entities/listing-request.entity';
import {
  ContactRequest,
  ContactRequestSchema,
} from '../crm/entities/contact.entity';
import { Lead, LeadSchema } from '../crm/entities/lead.entity';

@Module({
  imports: [
    UsersModule,
    MongooseModule.forFeature([
      { name: Property.name, schema: PropertySchema },
      { name: Investment.name, schema: InvestmentSchema },
      { name: ListingRequest.name, schema: ListingRequestSchema },
      { name: ContactRequest.name, schema: ContactRequestSchema },
      { name: Lead.name, schema: LeadSchema },
    ]),
  ],
  providers: [DemoSeed, JwbDemoSeed],
  exports: [DemoSeed, JwbDemoSeed],
})
export class DemoModule {}


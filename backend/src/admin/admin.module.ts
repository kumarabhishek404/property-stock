import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { Property, PropertySchema } from '../properties/entities/property.entity';
import { User, UserSchema } from '../users/entities/user.entity';
import {
  ListingRequest,
  ListingRequestSchema,
} from '../listing-requests/entities/listing-request.entity';
import { CrmModule } from '../crm/crm.module';
import {
  ContactRequest,
  ContactRequestSchema,
} from '../crm/entities/contact.entity';
import { Lead, LeadSchema } from '../crm/entities/lead.entity';

@Module({
  imports: [
    CrmModule,
    MongooseModule.forFeature([
      { name: Property.name, schema: PropertySchema },
      { name: User.name, schema: UserSchema },
      { name: ListingRequest.name, schema: ListingRequestSchema },
      { name: ContactRequest.name, schema: ContactRequestSchema },
      { name: Lead.name, schema: LeadSchema },
    ]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}

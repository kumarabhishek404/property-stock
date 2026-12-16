import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  ListingRequest,
  ListingRequestSchema,
} from './entities/listing-request.entity';
import { ListingRequestsService } from './listing-requests.service';
import { ListingRequestsController } from './listing-requests.controller';
import { PropertiesModule } from '../properties/properties.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ListingRequest.name, schema: ListingRequestSchema },
    ]),
    PropertiesModule,
  ],
  providers: [ListingRequestsService],
  controllers: [ListingRequestsController],
  exports: [ListingRequestsService],
})
export class ListingRequestsModule {}

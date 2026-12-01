import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ListingRequest } from './entities/listing-request.entity';
import { ListingRequestsService } from './listing-requests.service';
import { ListingRequestsController } from './listing-requests.controller';
import { PropertiesModule } from '../properties/properties.module';

@Module({
  imports: [TypeOrmModule.forFeature([ListingRequest]), PropertiesModule],
  providers: [ListingRequestsService],
  controllers: [ListingRequestsController],
  exports: [ListingRequestsService],
})
export class ListingRequestsModule {}

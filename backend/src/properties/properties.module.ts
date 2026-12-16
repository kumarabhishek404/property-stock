import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Property, PropertySchema } from './entities/property.entity';
import {
  Investment,
  InvestmentSchema,
} from '../investments/entities/investment.entity';
import { PropertiesService } from './properties.service';
import { PropertiesController } from './properties.controller';
import { PropertiesSeed } from './properties.seed';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Property.name, schema: PropertySchema },
      { name: Investment.name, schema: InvestmentSchema },
    ]),
    UsersModule,
  ],
  providers: [PropertiesService, PropertiesSeed],
  controllers: [PropertiesController],
  exports: [PropertiesService, PropertiesSeed],
})
export class PropertiesModule {}

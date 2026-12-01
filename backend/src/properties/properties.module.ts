import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Property } from './entities/property.entity';
import { PropertiesService } from './properties.service';
import { PropertiesController } from './properties.controller';
import { PropertiesSeed } from './properties.seed';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [TypeOrmModule.forFeature([Property]), UsersModule],
  providers: [PropertiesService, PropertiesSeed],
  controllers: [PropertiesController],
  exports: [PropertiesService, PropertiesSeed],
})
export class PropertiesModule {}

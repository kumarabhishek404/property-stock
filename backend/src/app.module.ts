import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PropertiesModule } from './properties/properties.module';
import { InvestmentsModule } from './investments/investments.module';
import { PaymentsModule } from './payments/payments.module';
import { UsersService } from './users/users.service';
import { User } from './users/entities/user.entity';
import { Property } from './properties/entities/property.entity';
import { Investment } from './investments/entities/investment.entity';
import { Payment } from './payments/entities/payment.entity';
import { AppController } from './app.controller';
import { PropertiesSeed } from './properties/properties.seed';
import { DemoModule } from './demo/demo.module';
import { DemoSeed } from './demo/demo.seed';
import { ListingRequestsModule } from './listing-requests/listing-requests.module';
import { ListingRequest } from './listing-requests/entities/listing-request.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: Number(config.get<string>('DB_PORT', '3306')),
        username: config.get<string>('DB_USERNAME', 'propertystock'),
        password: config.get<string>('DB_PASSWORD', 'propertystock'),
        database: config.get<string>('DB_DATABASE', 'property_stock'),
        entities: [User, Property, Investment, Payment, ListingRequest],
        synchronize: true,
        logging: config.get<string>('NODE_ENV') === 'development',
      }),
    }),
    AuthModule,
    UsersModule,
    PropertiesModule,
    InvestmentsModule,
    PaymentsModule,
    ListingRequestsModule,
    DemoModule,
  ],
  controllers: [AppController],
})
export class AppModule implements OnModuleInit {
  constructor(
    private readonly usersService: UsersService,
    private readonly propertiesSeed: PropertiesSeed,
    private readonly demoSeed: DemoSeed,
  ) {}

  async onModuleInit() {
    await this.usersService.ensureSeedAdmin();
    await this.propertiesSeed.seedIfEmpty();
    await this.demoSeed.seedDemoUser();
  }
}

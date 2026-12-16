import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PropertiesModule } from './properties/properties.module';
import { InvestmentsModule } from './investments/investments.module';
import { PaymentsModule } from './payments/payments.module';
import { UsersService } from './users/users.service';
import { AppController } from './app.controller';
import { PropertiesSeed } from './properties/properties.seed';
import { DemoModule } from './demo/demo.module';
import { DemoSeed } from './demo/demo.seed';
import { ListingRequestsModule } from './listing-requests/listing-requests.module';
import { MediaAssetsModule } from './media-assets/media-assets.module';
import { MediaAssetsSeed } from './media-assets/media-assets.seed';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const uri =
          config.get<string>('MONGODB_URI') ||
          config.get<string>('DATABASE_URL') ||
          'mongodb://127.0.0.1:27017/property_stock';

        return {
          uri,
          serverSelectionTimeoutMS: 10000,
        };
      },
    }),
    AuthModule,
    UsersModule,
    PropertiesModule,
    InvestmentsModule,
    PaymentsModule,
    ListingRequestsModule,
    MediaAssetsModule,
    DemoModule,
  ],
  controllers: [AppController],
})
export class AppModule implements OnModuleInit {
  constructor(
    private readonly usersService: UsersService,
    private readonly propertiesSeed: PropertiesSeed,
    private readonly demoSeed: DemoSeed,
    private readonly mediaAssetsSeed: MediaAssetsSeed,
  ) {}

  async onModuleInit() {
    await this.usersService.ensureSeedAdmin();
    await this.propertiesSeed.seedIfEmpty();
    await this.mediaAssetsSeed.seedIfEmpty();
    await this.demoSeed.seedDemoUser();
  }
}

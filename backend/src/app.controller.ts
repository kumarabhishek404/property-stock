import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { databaseNameFromUri } from './common/mongodb/resolve-uri';

@Controller()
export class AppController {
  constructor(private readonly config: ConfigService) {}

  @Get('health')
  health() {
    const isProd = this.config.get<string>('NODE_ENV') === 'production';
    const uri =
      (isProd
        ? this.config.get<string>('MONGODB_URI_PRODUCTION')
        : this.config.get<string>('MONGODB_URI_DEVELOPMENT')) ||
      this.config.get<string>('MONGODB_URI') ||
      this.config.get<string>('DATABASE_URL') ||
      '';

    return {
      status: 'ok',
      service: 'PropertyStock API',
      environment: isProd ? 'production' : 'development',
      database: uri ? databaseNameFromUri(uri) : 'unknown',
      timestamp: new Date().toISOString(),
    };
  }
}

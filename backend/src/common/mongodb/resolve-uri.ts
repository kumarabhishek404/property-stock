import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const logger = new Logger('MongoDB');

export function databaseNameFromUri(uri: string): string {
  try {
    const parsed = new URL(uri.replace(/^mongodb(\+srv)?:\/\//, 'https://'));
    const name = parsed.pathname.replace(/^\//, '').split('?')[0];
    return name || '(default)';
  } catch {
    return '(unknown)';
  }
}

/**
 * Development → MONGODB_URI_DEVELOPMENT → DB `property_stock_dev`
 * Production  → MONGODB_URI_PRODUCTION  → DB `property_stock`
 * Fallback    → MONGODB_URI / DATABASE_URL
 */
export function resolveMongoUri(config: ConfigService): string {
  const isProd = config.get<string>('NODE_ENV') === 'production';

  const uri =
    (isProd
      ? config.get<string>('MONGODB_URI_PRODUCTION')
      : config.get<string>('MONGODB_URI_DEVELOPMENT')) ||
    config.get<string>('MONGODB_URI') ||
    config.get<string>('DATABASE_URL') ||
    (isProd
      ? 'mongodb://127.0.0.1:27017/property_stock'
      : 'mongodb://127.0.0.1:27017/property_stock_dev');

  logger.log(
    `Using ${isProd ? 'production' : 'development'} database: ${databaseNameFromUri(uri)}`,
  );

  return uri;
}

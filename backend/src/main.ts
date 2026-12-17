import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { UPLOADS_DIR } from './properties/upload.config';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);
  const isProd = config.get<string>('NODE_ENV') === 'production';

  // Needed behind Nginx / ALB on AWS EC2 so upload URLs use https
  app.set('trust proxy', 1);

  const configuredOrigins = (
    config.get<string>('CORS_ORIGINS') ||
    'http://localhost:3000,http://localhost:3002'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: (origin, callback) => {
      // Native apps / curl / same-origin have no Origin header
      if (!origin) {
        callback(null, true);
        return;
      }
      if (configuredOrigins.includes(origin) || configuredOrigins.includes('*')) {
        callback(null, true);
        return;
      }
      // Allow LAN device testing in non-production (e.g. http://192.168.x.x:3002)
      if (
        !isProd &&
        /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})(:\d+)?$/.test(
          origin,
        )
      ) {
        callback(null, true);
        return;
      }
      callback(new Error(`CORS blocked for origin: ${origin}`), false);
    },
    credentials: true,
  });

  app.useStaticAssets(UPLOADS_DIR, { prefix: '/uploads/' });

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  const port = Number(config.get<string>('PORT', '3001'));
  await app.listen(port, '0.0.0.0');
  console.log(
    `PropertyStock API running on http://0.0.0.0:${port}/api (${isProd ? 'production' : 'development'})`,
  );
}
bootstrap();

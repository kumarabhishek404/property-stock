import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { UPLOADS_DIR } from './properties/upload.config';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);

  const origins = (
    config.get<string>('CORS_ORIGINS') ||
    'http://localhost:3000,http://localhost:3002'
  ).split(',');

  app.enableCors({
    origin: origins,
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
  await app.listen(port);
  console.log(`PropertyStock API running on http://localhost:${port}/api`);
}
bootstrap();

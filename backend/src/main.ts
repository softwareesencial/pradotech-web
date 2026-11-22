import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);

  app.setGlobalPrefix('api');

  // Product images live in a folder/volume written by the ERP and mounted read-only here
  app.useStaticAssets(config.getOrThrow<string>('MEDIA_DIR'), {
    prefix: '/api/media/',
    index: false,
    dotfiles: 'deny',
    maxAge: '1d',
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  });
  app.enableCors({
    origin: (config.get<string>('CORS_ORIGIN') ?? '').split(',').map((o) => o.trim()).filter(Boolean),
    methods: ['GET'],
  });

  await app.listen(config.get<number>('PORT') ?? 3100);
}

bootstrap();

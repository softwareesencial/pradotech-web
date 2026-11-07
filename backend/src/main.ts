import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: (config.get<string>('CORS_ORIGIN') ?? '').split(',').map((o) => o.trim()).filter(Boolean),
    methods: ['GET'],
  });

  await app.listen(config.get<number>('PORT') ?? 3100);
}

bootstrap();

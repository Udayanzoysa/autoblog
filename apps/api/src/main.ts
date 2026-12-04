import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { json, urlencoded } from 'express';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LocalStorageAdapter } from './storage/adapters/local-storage.adapter';

export async function createHttpApplication(): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
  });
  const config = app.get(ConfigService);

  // Behind a reverse proxy (Caddy in production) the real client IP arrives in
  // X-Forwarded-For. Trusting private/loopback hops keeps rate limiting per
  // client instead of per proxy. Example: TRUST_PROXY="loopback, uniquelocal".
  const trustProxy = config.get<string>('TRUST_PROXY');
  if (trustProxy) {
    app.set('trust proxy', trustProxy);
  }

  app.setGlobalPrefix('api/v1');

  // Images are loaded by the Next.js origin on a different port, so CORP must
  // allow cross-origin embedding. Default helmet CORP is same-origin.
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  app.enableCors({
    origin: config.get<string>('CORS_ORIGIN', 'http://localhost:3000'),
    credentials: true,
  });

  // Register both parsers explicitly so a scoped JSON parser cannot suppress
  // Nest's parser for ordinary requests such as sign-in and admin edits.
  app.use('/api/v1/internal/editorial/images', json({ limit: '7mb' }));
  app.use(json(), urlencoded({ extended: true }));

  // Public file serving sits outside /api/v1 so URLs stay short and stable.
  const storage = app.get(LocalStorageAdapter);
  app.useStaticAssets(storage.getRoot(), {
    prefix: '/uploads/',
    fallthrough: false,
    maxAge: '7d',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());

  return app;
}

async function bootstrap(): Promise<void> {
  const app = await createHttpApplication();
  const port = app.get(ConfigService).get<number>('PORT', 3001);
  await app.listen(port);

  new Logger('Bootstrap').log(
    `API listening on http://localhost:${port}/api/v1`,
  );
}

if (require.main === module) void bootstrap();

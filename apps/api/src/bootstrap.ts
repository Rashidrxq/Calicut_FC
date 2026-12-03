import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { NestFactory } from '@nestjs/core';
import { ConsoleLogger, ValidationPipe, VersioningType } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { ErrorFilter } from './common/errors';
import { activeMediaDriver, resolveLocalUploadDir } from './media/media.storage';

function resolveAdminDist(): string | null {
  const candidates = [
    process.env.ADMIN_DIST_DIR,
    resolve(process.cwd(), '../cms/dist'),
    resolve(process.cwd(), 'apps/cms/dist'),
  ].filter((value): value is string => Boolean(value));
  for (const dir of candidates) {
    if (existsSync(join(dir, 'index.html'))) return dir;
  }
  return null;
}

export async function createApp() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { logger: new ConsoleLogger({ json: true }) });
  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useGlobalFilters(new ErrorFilter());

  const publicOrigins = (process.env.PUBLIC_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
  app.enableCors({
    origin: (origin, cb) => {
      if (!origin || !publicOrigins.length || publicOrigins.includes(origin)) return cb(null, true);
      if (process.env.NODE_ENV !== 'production' && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
        return cb(null, true);
      }
      return cb(null, false);
    },
    methods: ['GET', 'HEAD', 'OPTIONS'],
  });

  const uploadDir = resolveLocalUploadDir();
  if (activeMediaDriver() === 'LOCAL' || existsSync(uploadDir)) {
    app.useStaticAssets(uploadDir, { prefix: '/uploads' });
  }

  const adminDist = resolveAdminDist();
  if (adminDist) {
    app.useStaticAssets(adminDist, { prefix: '/admin', index: false, redirect: false });
    app.use('/admin', (req: { method?: string }, res: { setHeader(name: string, value: string): void; sendFile(path: string): void }, next: () => void) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      return res.sendFile(join(adminDist, 'index.html'));
    });
  }

  app.enableShutdownHooks();
  return app;
}

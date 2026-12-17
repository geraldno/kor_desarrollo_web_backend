import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { mkdirSync } from 'node:fs';
import { AppModule } from './app.module.js';
import { UPLOADS_DIR, UPLOADS_PREFIX } from './prendas/uploads.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  if (process.env.TRUST_PROXY) app.set('trust proxy', 1); // detrás de un proxy (Render, nginx) para registrar la IP real

  const origenes = (process.env.FRONTEND_URL ?? 'http://localhost:5173,http://localhost:8080').split(',').map((o) => o.trim());
  app.enableCors({ origin: origenes });
  // fotos de las prendas subidas por el admin; el nombre es un UUID, por eso se pueden cachear mucho tiempo
  mkdirSync(UPLOADS_DIR, { recursive: true });
  app.useStaticAssets(UPLOADS_DIR, {
    prefix: UPLOADS_PREFIX,
    maxAge: '30d',
    immutable: true,
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const documento = new DocumentBuilder()
    .setTitle('Archivo personal - API')
    .setDescription('Tienda y archivo personal de ropa: prendas, usuarios, pedidos y reportes.')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, documento));

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();

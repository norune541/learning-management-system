import { Logger, StandardSchemaValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import type { NestExpressApplication } from '@nestjs/platform-express';

import { AppModule } from './app.module.js';
import { env } from './config/env.js';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.set('trust proxy', 1);
  app.enableCors({
    origin: env.FRONTEND_URL,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Retry-After'],
  });
  app.use(helmet());
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new StandardSchemaValidationPipe());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Global Green Hub API')
    .setDescription(
      'Global Green Hub LMS API: authentication, learning courses/lessons/materials, homework versioning & reviews, and parent analytics',
    )
    .setVersion('1.0')
    .addTag('auth', 'Authentication and current user profile')
    .addTag('learning', 'Courses, lessons, and learning materials')
    .addTag('homework', 'Assignments, versioned submissions, and teacher reviews')
    .addTag('files', 'Private attachment uploads and authorized downloads')
    .addTag('parent', 'Read-only child progress and analytics for parents')
    .addTag('assistant', 'AI learning assistants Diana and Iksik for students')
    .addTag('quizzes', 'AI-generated homework quizzes, attempts, and recommendations')
    .addTag('health', 'Service health checks')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document, { jsonDocumentUrl: 'api-json' });

  await app.listen(env.PORT, '0.0.0.0');
  logger.log(`API running at http://localhost:${env.PORT}/api`);
  logger.log(`Swagger UI: http://localhost:${env.PORT}/docs`);
}

void bootstrap();

import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { envSchema } from './config/env.js';
import { AssistantModule } from './modules/assistant/assistant.module.js';
import { AuditModule } from './modules/audit/audit.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { ClaudeModule } from './modules/claude/claude.module.js';
import { FilesModule } from './modules/files/files.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { HomeworkModule } from './modules/homework/homework.module.js';
import { LearningModule } from './modules/learning/learning.module.js';
import { ParentModule } from './modules/parent/parent.module.js';
import { QuizModule } from './modules/quiz/quiz.module.js';
import { UserModule } from './modules/user/user.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: (config) => envSchema.parse(config),
    }),
    PrismaModule,
    AuditModule,
    UserModule,
    AuthModule,
    HealthModule,
    ClaudeModule,
    FilesModule,
    LearningModule,
    HomeworkModule,
    ParentModule,
    AssistantModule,
    QuizModule,
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 100 }],
    }),
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}

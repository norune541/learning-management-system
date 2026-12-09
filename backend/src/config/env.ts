import 'dotenv/config';
import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  FRONTEND_URL: z.url().default('http://localhost:5173'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET must contain at least 32 characters'),
  JWT_EXPIRES_IN_SECONDS: z.coerce.number().int().positive().default(86_400),
  ANTHROPIC_API_KEY: z.string().trim().optional(),
  CLAUDE_MODEL: z.string().trim().min(1).default('claude-3-5-haiku-latest'),
  FILE_STORAGE_DIR: z.string().trim().min(1).default('./storage/files'),
  MAX_FILE_SIZE_BYTES: z.coerce
    .number()
    .int()
    .positive()
    .default(20 * 1024 * 1024),
});

export type AppEnv = z.infer<typeof envSchema>;

let env: AppEnv;
try {
  env = envSchema.parse(process.env);
} catch (error) {
  if (error instanceof z.ZodError) {
    console.error('Environment variable validation error:');
    console.error(JSON.stringify(error.flatten().fieldErrors, null, 2));
  } else {
    console.error('Unexpected environment validation error:', error);
  }
  process.exit(1);
}

export { env };

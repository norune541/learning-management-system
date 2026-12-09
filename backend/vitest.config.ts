import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['**/*-unit.spec.ts'],
    exclude: ['**/node_modules/**', '**/dist/**'],
    env: {
      NODE_ENV: 'test',
      PORT: '3000',
      FRONTEND_URL: 'http://localhost:5173',
      DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/ktech_test?schema=public',
      JWT_SECRET: 'test-jwt-secret-that-is-at-least-32-characters',
      JWT_EXPIRES_IN_SECONDS: '86400',
      CLAUDE_MODEL: 'claude-3-5-haiku-latest',
    },
  },
});

import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': path.join(import.meta.dirname, 'apps/web/src') } },
  test: {
    include: ['packages/*/test/**/*.test.ts', 'apps/*/test/**/*.test.ts'], fileParallelism: false, hookTimeout: 240_000, testTimeout: 30_000,
    globalSetup: ['apps/server/test/setup.ts'],
    env: { NODE_ENV: 'test', RATE_LIMIT_SCALE: '1', PUBLIC_URL: 'http://localhost:3000', DATABASE_URL: process.env.TEST_DATABASE_URL ?? 'postgresql://sendwish:sendwish@127.0.0.1:54329/sendwish_test', APP_SECRET: 'test-secret-test-secret-test-secret', S3_BUCKET: '', GOOGLE_CLIENT_ID: '', SMTP_URL: 'smtp://127.0.0.1:52525', MAIL_FROM: 'UtsavWish <hello@sendwish.test>', VAPID_PUBLIC_KEY: '', VAPID_PRIVATE_KEY: '' },
  },
});

import { execSync } from 'node:child_process';
import path from 'node:path';
import pg from 'pg';

const server = path.join(import.meta.dirname, '..');
const url = process.env.TEST_DATABASE_URL ?? 'postgresql://sendwish:sendwish@127.0.0.1:54329/sendwish_test';

/** Brings up the test database, applies migrations and loads the launch content once. */
export default async function setup() {
  let stop: (() => Promise<void>) | undefined;
  if (!process.env.TEST_DATABASE_URL) {
    // @ts-expect-error plain JavaScript module
    const { startDb } = await import('../../../scripts/dev-db.mjs');
    const pg = await startDb();
    if (pg) stop = () => pg.stop();
  }
  const env = { ...process.env, NODE_ENV: 'test', PUBLIC_URL: 'http://localhost:3000', DATABASE_URL: url, APP_SECRET: 'test-secret-test-secret-test-secret', ADMIN_EMAIL: 'owner@sendwish.test', ADMIN_PASSWORD: 'owner-password-for-tests', S3_BUCKET: '' };
  execSync('npx prisma migrate deploy', { cwd: server, env, stdio: 'pipe' });
  execSync('npx tsx prisma/seed.ts', { cwd: server, env, stdio: 'pipe' });
  // Earlier runs of the same day would count towards the daily limit. Only a database named as a test one is touched.
  if (!new URL(url).pathname.includes('test')) throw new Error('TEST_DATABASE_URL must name a test database');
  const db = new pg.Client(url);
  await db.connect();
  await db.query('DELETE FROM "GreetingLink"');
  await db.end();
  return stop;
}

// First-time setup: .env with random secrets, database, tables and launch content.
import { execSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import * as webpush from 'web-push';
import { PORT, startDb } from './dev-db.mjs';

const root = path.join(import.meta.dirname, '..');
const env = path.join(root, '.env');
if (!fs.existsSync(env)) {
  const secret = () => randomBytes(24).toString('base64url');
  fs.writeFileSync(env, fs.readFileSync(path.join(root, '.env.example'), 'utf8').replace(/^APP_SECRET=$/m, `APP_SECRET=${randomBytes(32).toString('base64url')}`).replace(/^ADMIN_EMAIL=$/m, 'ADMIN_EMAIL=admin@sendwish.test').replace(/^ADMIN_PASSWORD=$/m, `ADMIN_PASSWORD=${secret()}`));
  console.log('Created .env. Your administrator password is in it (ADMIN_PASSWORD).');
}
// Keys for reminders. Added to an existing .env too, and never replaced.
const text = fs.readFileSync(env, 'utf8');
if (!/^VAPID_PRIVATE_KEY=\S/m.test(text)) {
  const { publicKey, privateKey } = webpush.generateVAPIDKeys();
  fs.writeFileSync(env, `${text.replace(/^VAPID_(PUBLIC|PRIVATE)_KEY=.*\r?\n?/gm, '').trimEnd()}\nVAPID_PUBLIC_KEY=${publicKey}\nVAPID_PRIVATE_KEY=${privateKey}\n`);
  console.log('Added keys for reminders to .env.');
}
dotenv.config({ path: env, quiet: true });
const pg = process.env.DATABASE_URL?.includes(`127.0.0.1:${PORT}/`) ? await startDb() : null;
try {
  for (const script of ['db:generate', 'db:migrate', 'db:seed']) execSync(`npm run ${script}`, { cwd: root, stdio: 'inherit' });
  console.log('\nReady. Start the site with: npm run dev');
} finally {
  await pg?.stop();
}
process.exit(process.exitCode ?? 0);

// Creates the tables and the launch content in the production database, from this computer.
// Run: npm run db:production. It reads .env.production. It only adds, and is safe to repeat.
import EmbeddedPostgres from 'embedded-postgres';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import pg from 'pg';

const root = path.join(import.meta.dirname, '..');
const { DATABASE_URL: url = '', ADMIN_EMAIL: email = '', ADMIN_PASSWORD: password = '' } = process.env;
const run = (cmd, env = {}) => execSync(cmd, { cwd: root, stdio: 'inherit', env: { ...process.env, ...env } });

function check() {
  const problems = [];
  if (!/^postgres(ql)?:\/\/[^:/]+:[^@]+@[^/@]+\/\w+/.test(url) || url.includes('USER:PASSWORD@HOST')) problems.push('DATABASE_URL is not filled in yet, or its form is wrong.');
  else if (/\[|YOUR-PASSWORD/.test(url)) problems.push('DATABASE_URL still has the [YOUR-PASSWORD] placeholder. Put the database password there, without the brackets.');
  if (url.includes(':6543')) problems.push('DATABASE_URL uses port 6543. Use the "Session pooler" address with port 5432.');
  if (!email || !password) problems.push('ADMIN_EMAIL and ADMIN_PASSWORD are not filled in yet.');
  if (problems.length) throw new Error(`Nothing was changed. Please correct .env.production:\n- ${problems.join('\n- ')}`);
}
async function isEmpty() {
  const db = new pg.Client({ connectionString: url });
  await db.connect();
  const { rowCount } = await db.query('SELECT 1 FROM "Festival" LIMIT 1');
  await db.end();
  return !rowCount;
}

/** Prepares the content in a temporary database on this computer and copies it over in one step: thousands of single
 *  messages to a database far away would take very long, and a lost connection would leave it half filled. */
async function copyContent() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'utsavwish-db-'));
  const port = 54397;
  const local = new EmbeddedPostgres({ databaseDir: path.join(temp, 'data'), port, user: 'local', password: 'local', persistent: true, initdbFlags: ['--encoding=UTF8', '--locale=C'], postgresFlags: ['-c', 'listen_addresses=127.0.0.1'], onLog: () => {}, onError: () => {} });
  // Without an administrator, so the files left in the temporary folder hold only public content.
  const env = { DATABASE_URL: `postgresql://local:local@127.0.0.1:${port}/postgres`, ADMIN_EMAIL: '', ADMIN_PASSWORD: '' };
  const folder = path.join(temp, 'content');
  await local.initialise();
  await local.start();
  try {
    run('npm run db:migrate', env);
    run('npm run db:seed', env);
    run('node scripts/backup.mjs', { ...env, BACKUP_FOLDER: folder });
  } finally {
    await local.stop();
  }
  console.log('Copying the content to the production database...');
  run(`node scripts/backup.mjs restore "${folder}"`);
}

try {
  check();
  console.log('Preparing the production database. This takes a few minutes.');
  run('npm run db:generate');
  run('npm run db:migrate');
  if (await isEmpty()) await copyContent();
  // Creates the administrator, and adds content that is newer than the database.
  run('npm run db:seed');
  console.log('\nThe production database is ready.');
} catch (e) {
  console.error(`\n${e.message}`);
  process.exitCode = 1;
}
process.exit();

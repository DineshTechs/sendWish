// Starts the project-local database when the .env points at it, then the site with live reload.
import { spawn } from 'node:child_process';
import path from 'node:path';
import dotenv from 'dotenv';
import { PORT, startDb } from './dev-db.mjs';

const root = path.join(import.meta.dirname, '..');
dotenv.config({ path: path.join(root, '.env'), quiet: true });
const pg = process.env.DATABASE_URL?.includes(`127.0.0.1:${PORT}/`) ? await startDb() : null;
const child = spawn(process.execPath, ['--import', 'tsx', '--watch-path=src', '--watch-preserve-output', 'src/index.ts'], { cwd: path.join(root, 'apps/server'), stdio: 'inherit' });
let done = false;
const stop = async () => {
  if (done) return;
  done = true;
  child.kill();
  await pg?.stop();
  process.exit(0);
};
child.on('exit', stop);
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

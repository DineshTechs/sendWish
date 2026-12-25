// Runs a project-local PostgreSQL for development and tests. Data lives in .data/postgres.
import EmbeddedPostgres from 'embedded-postgres';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

const root = path.join(import.meta.dirname, '..');
export const PORT = Number(process.env.DEV_DB_PORT ?? 54329);

export const isUp = () =>
  new Promise((resolve) => {
    const socket = net.connect(PORT, '127.0.0.1');
    socket.once('connect', () => (socket.destroy(), resolve(true)));
    socket.once('error', () => resolve(false));
  });

export async function startDb() {
  if (await isUp()) return null;
  const databaseDir = path.join(root, '.data/postgres');
  const pg = new EmbeddedPostgres({
    databaseDir,
    port: PORT,
    user: 'sendwish',
    password: 'sendwish',
    persistent: true,
    initdbFlags: ['--encoding=UTF8', '--locale=C'],
    postgresFlags: ['-c', 'listen_addresses=127.0.0.1'],
    onLog: () => {},
    onError: (e) => e && console.error(String(e)),
  });
  if (!fs.existsSync(path.join(databaseDir, 'PG_VERSION'))) await pg.initialise();
  await pg.start();
  const client = pg.getPgClient();
  await client.connect();
  for (const name of ['sendwish_dev', 'sendwish_test']) {
    const { rowCount } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [name]);
    if (!rowCount) await client.query(`CREATE DATABASE ${name}`);
  }
  await client.end();
  return pg;
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const pg = await startDb();
  if (!pg) {
    console.log(`Development database already running on port ${PORT}.`);
  } else {
    console.log(`Development database ready on port ${PORT}. Press Ctrl+C to stop.`);
    const stop = async () => { await pg.stop(); process.exit(0); };
    process.on('SIGINT', stop);
    process.on('SIGTERM', stop);
    setInterval(() => {}, 1 << 30);
  }
}

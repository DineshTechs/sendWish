// npm run backup                      saves all data (and local uploads) to backups/<date>/, or only the data to BACKUP_FOLDER
// npm run backup -- restore <folder>  loads a backup into an empty database that has the tables (npm run db:migrate)
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { once } from 'node:events';
import { createGunzip, createGzip } from 'node:zlib';
import dotenv from 'dotenv';
import pg from 'pg';

const root = path.join(import.meta.dirname, '..');
dotenv.config({ path: path.join(root, '.env'), quiet: true });
const name = (t) => `"${t.replaceAll('"', '""')}"`;
const uploads = path.join(root, 'uploads');

/** Tables ordered so that everything a row refers to comes before it. */
async function tables(db) {
  const all = (await db.query(`SELECT tablename AS t FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations' ORDER BY 1`)).rows.map((r) => r.t);
  const links = (await db.query(`SELECT c.relname AS child, p.relname AS parent FROM pg_constraint k JOIN pg_class c ON c.oid = k.conrelid JOIN pg_class p ON p.oid = k.confrelid WHERE k.contype = 'f' AND k.connamespace = 'public'::regnamespace AND k.conrelid <> k.confrelid`)).rows;
  const done = [];
  while (done.length < all.length) {
    const next = all.filter((t) => !done.includes(t) && links.every((l) => l.child !== t || done.includes(l.parent)));
    if (!next.length) throw new Error('Tables refer to each other in a circle');
    done.push(...next);
  }
  return done;
}
async function save(db) {
  const folder = process.env.BACKUP_FOLDER ?? path.join(root, 'backups', new Date().toISOString().slice(0, 19).replaceAll(':', '-'));
  fs.mkdirSync(folder, { recursive: true });
  const counts = {};
  // One snapshot for every table, while the site keeps running.
  await db.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
  for (const t of await tables(db)) {
    const zip = createGzip();
    const file = fs.createWriteStream(path.join(folder, `${t}.ndjson.gz`), { mode: 0o600 });
    zip.pipe(file);
    await db.query(`DECLARE c NO SCROLL CURSOR FOR SELECT to_jsonb(x)::text AS row FROM ${name(t)} x`);
    counts[t] = 0;
    for (;;) {
      const { rows } = await db.query('FETCH 1000 FROM c');
      if (!rows.length) break;
      counts[t] += rows.length;
      if (!zip.write(rows.map((r) => `${r.row}\n`).join(''))) await once(zip, 'drain');
    }
    await db.query('CLOSE c');
    zip.end();
    await once(file, 'close');
  }
  await db.query('COMMIT');
  if (!process.env.BACKUP_FOLDER && fs.existsSync(uploads)) fs.cpSync(uploads, path.join(folder, 'uploads'), { recursive: true });
  // Written last: a folder without this file is an unfinished backup.
  fs.writeFileSync(path.join(folder, 'backup.json'), JSON.stringify({ created: new Date().toISOString(), counts }, null, 2));
  console.log(`Saved ${Object.values(counts).reduce((a, b) => a + b, 0)} rows to ${path.relative(root, folder)}`);
}
async function restore(db, folder) {
  const { counts } = JSON.parse(fs.readFileSync(path.join(folder, 'backup.json'), 'utf8'));
  const list = await tables(db);
  for (const t of list) if ((await db.query(`SELECT 1 FROM ${name(t)} LIMIT 1`)).rowCount) throw new Error(`Table ${t} already has data. Restore only into an empty database.`);
  await db.query('BEGIN');
  for (const t of list) {
    const file = path.join(folder, `${t}.ndjson.gz`);
    if (!fs.existsSync(file)) continue;
    await db.query('CREATE TEMP TABLE incoming (row jsonb) ON COMMIT DROP');
    let batch = [];
    const flush = async () => {
      if (batch.length) await db.query('INSERT INTO incoming SELECT unnest($1::text[])::jsonb', [batch]);
      batch = [];
    };
    for await (const line of readline.createInterface({ input: fs.createReadStream(file).pipe(createGunzip()), crlfDelay: Infinity })) {
      if (line) batch.push(line);
      if (batch.length === 1000) await flush();
    }
    await flush();
    // One statement per table, so rows that refer to other rows of the same table are accepted.
    const { rowCount } = await db.query(`INSERT INTO ${name(t)} SELECT r.* FROM incoming, jsonb_populate_record(NULL::${name(t)}, incoming.row) r`);
    if (rowCount !== counts[t]) throw new Error(`Table ${t}: expected ${counts[t]} rows, found ${rowCount}`);
    await db.query('DROP TABLE incoming');
  }
  await db.query('COMMIT');
  const files = path.join(folder, 'uploads');
  if (fs.existsSync(files)) fs.cpSync(files, uploads, { recursive: true, force: false });
  console.log(`Restored ${Object.values(counts).reduce((a, b) => a + b, 0)} rows`);
}

const [command, folder] = process.argv.slice(2);
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
try {
  if (command === 'restore') {
    if (!folder) throw new Error('Name the backup folder: npm run backup -- restore backups/2026-01-31T02-00-00');
    await restore(db, path.resolve(root, folder));
  } else await save(db);
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await db.end();
}

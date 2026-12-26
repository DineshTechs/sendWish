// Finds out which part of picture making fails on a server: node scripts/check-pictures.mjs
// Every part runs in a process of its own, so a crash is reported and the running site is not touched. It prints no settings.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

const root = path.join(import.meta.dirname, '..');
const home = fs.existsSync(path.join(root, 'hosting/node_modules')) ? path.join(root, 'hosting') : root;
const require = createRequire(path.join(home, 'package.json'));
const threads = () => (process.platform === 'linux' ? /Threads:\s+(\d+)/.exec(fs.readFileSync('/proc/self/status', 'utf8'))?.[1] : '?');
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#a01"/><circle cx="600" cy="300" r="200" fill="#fc0"/></svg>';
const png = () => { const { Resvg } = require('@resvg/resvg-js'); return Buffer.from(new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng()); };
const one = () => { const sharp = require('sharp'); sharp.cache(false); sharp.concurrency(1); return sharp; };
const flat = { create: { width: 1200, height: 630, channels: 3, background: '#a01' } };

const parts = {
  'drawing (resvg)': () => png().length,
  'photo library loads (sharp)': () => one().versions.vips,
  'plain jpeg (sharp)': async () => (await one()(flat).jpeg().toBuffer()).length,
  'small jpeg (sharp, mozjpeg)': async () => (await one()(flat).jpeg({ quality: 84, mozjpeg: true }).toBuffer()).length,
  'photo as webp (sharp)': async () => (await one()(flat).webp({ quality: 82 }).toBuffer()).length,
  'drawing to jpeg (both)': async () => (await one()(png()).jpeg({ quality: 84, mozjpeg: true }).toBuffer()).length,
  'font unpacking (wawoff2)': async () => (await require('wawoff2').decompress(fs.readFileSync(require.resolve('@fontsource/mukta/files/mukta-latin-400-normal.woff2')))).length,
  'letter shaping (harfbuzz)': async () => Object.keys(await import(`file://${require.resolve('harfbuzzjs').replaceAll('\\', '/')}`)).length,
};

const name = process.argv[2];
if (name) {
  console.log(`result ${await parts[name]()}, ${threads()} threads`);
  process.exit();
}
console.log(`Node ${process.version}, glibc ${process.report.getReport().header.glibcVersionRuntime ?? '-'}, ${os.cpus().length} cores, ${os.cpus()[0]?.model}`);
if (process.platform === 'linux') {
  const flags = new Set(/^flags\s*:(.*)$/m.exec(fs.readFileSync('/proc/cpuinfo', 'utf8'))?.[1].split(' '));
  console.log(`Processor: ${['sse4_2', 'popcnt', 'avx', 'avx2'].map((f) => `${f} ${flags.has(f) ? 'yes' : 'NO'}`).join(', ')}`);
  console.log(fs.readFileSync('/proc/self/limits', 'utf8').split('\n').filter((l) => /processes|address space|resident|open files|data size/.test(l)).join('\n'));
}
for (const part of Object.keys(parts)) {
  const r = spawnSync(process.execPath, ['--v8-pool-size=1', '--max-semi-space-size=4', '--max-old-space-size=320', import.meta.filename, part], { encoding: 'utf8', env: { ...process.env, UV_THREADPOOL_SIZE: '2', TOKIO_WORKER_THREADS: '1' } });
  const ok = r.status === 0;
  console.log(`${ok ? 'ok    ' : 'FAILED'} ${part}: ${ok ? r.stdout.trim() : `${r.signal ?? `exit ${r.status}`} ${r.error?.code ?? ''} ${r.stderr.trim().split('\n').slice(0, 6).join(' | ').slice(0, 500)}`}`);
}

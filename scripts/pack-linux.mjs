// Makes release/utsavwish-linux.zip: the finished site with its Linux packages, for hosts that cannot build it.
// Unpack it in the app's folder on the server. It holds no settings: those stay in the host's panel.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.join(import.meta.dirname, '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' });
if (!process.argv.includes('--no-build')) run('npm run build', root);

const out = fs.mkdtempSync(path.join(os.tmpdir(), 'utsavwish-linux-'));
for (const d of ['apps/server/dist', 'apps/web/dist']) fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true, filter: (f) => !f.endsWith('.map') });

// The same package versions as in development, without the tools for building and testing.
const lock = read('package-lock.json').packages;
const names = ['apps/server', 'apps/web', 'packages/calendar', 'packages/content', 'packages/shared', 'packages/templates'].flatMap((d) => Object.keys(read(`${d}/package.json`).dependencies ?? {}));
const dependencies = Object.fromEntries([...new Set(names)].filter((n) => !n.startsWith('@sendwish/')).sort().map((n) => [n, lock[`node_modules/${n}`].version]));
const { name, version, engines, overrides } = read('package.json');
// One worker thread instead of four: small hosting plans limit the number of threads.
const start = 'node --v8-pool-size=1 apps/server/dist/index.js';
fs.writeFileSync(path.join(out, 'package.json'), JSON.stringify({ name, version, private: true, type: 'module', engines, scripts: { start }, dependencies, overrides }, null, 2) + '\n');
fs.writeFileSync(path.join(out, 'apps/web/package.json'), '{ "type": "module" }\n');
run('npm install --os=linux --cpu=x64 --libc=glibc --ignore-scripts --no-bin-links --no-audit --no-fund', out);

// Of the fonts, the server reads only the upright woff2 files. Browsers get theirs from apps/web/dist.
const fonts = path.join(out, 'node_modules/@fontsource');
for (const font of fs.readdirSync(fonts)) {
  const files = path.join(fonts, font, 'files');
  for (const f of fs.readdirSync(files)) if (!/-(400|500|600)-normal\.woff2$/.test(f)) fs.rmSync(path.join(files, f));
}

const native = fs.readdirSync(out, { recursive: true }).map(String).filter((f) => /\.(node|dll|dylib|exe)$|\.so(\.|$)/.test(f));
if (native.some((f) => /win32|darwin|\.(dll|exe|dylib)$/.test(f))) throw new Error(`Files for another system: ${native.join(', ')}`);
if (fs.readdirSync(out, { recursive: true }).some((f) => /^\.env/.test(path.basename(String(f))))) throw new Error('A settings file got into the package');
console.log(`Linux files: ${native.map((f) => path.basename(f)).join(', ')}`);

const zip = path.join(root, 'release/utsavwish-linux.zip');
fs.mkdirSync(path.dirname(zip), { recursive: true });
const tar = process.platform === 'win32' ? `"${process.env.SystemRoot}\\System32\\tar.exe" -a -cf` : 'zip -qr';
run(`${tar} "${zip}" apps node_modules package.json package-lock.json`, out);
console.log(`Ready: ${zip} (${Math.round(fs.statSync(zip).size / 1048576)} MB)`);
console.log(`Unpacked copy: ${out}`);

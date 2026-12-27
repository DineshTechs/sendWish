// Fills hosting/ with the finished site for Linux hosts that cannot install or build anything: pull and restart is enough.
// Run before every push that changes the site: npm run pack:linux. It holds no settings. Uploaded photos (hosting/uploads) are never touched.
import { build } from 'esbuild';
import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.join(import.meta.dirname, '..');
const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' });
if (!process.argv.includes('--no-build')) run('npm run build', root);
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'utsavwish-linux-'));

// Libraries go into the bundles, except those that bring their own binary files.
const outside = ['@resvg/resvg-js', 'harfbuzzjs', 'sharp', 'wawoff2'];
const common = {
  bundle: true, platform: 'node', target: 'node22', format: 'esm', minifySyntax: true, legalComments: 'none', logLevel: 'warning', external: [...outside, 'vite', 'pg-native'],
  define: { 'process.env.NODE_ENV': '"production"' },
  banner: { js: "import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));" },
};
await build({ ...common, entryPoints: [path.join(root, 'apps/server/dist/index.js')], outfile: path.join(out, 'apps/server/dist/index.js') });
await build({ ...common, entryPoints: [path.join(root, 'apps/web/dist/server/entry-server.js')], outdir: path.join(out, 'apps/web/dist/server'), splitting: true, chunkNames: 'chunks/[name]-[hash]' });
fs.cpSync(path.join(root, 'apps/web/dist/client'), path.join(out, 'apps/web/dist/client'), { recursive: true });

// The remaining packages, in the versions used in development.
const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8')).packages;
const dependencies = Object.fromEntries(outside.map((n) => [n, lock[`node_modules/${n}`].version]));
fs.writeFileSync(path.join(out, 'package.json'), `${JSON.stringify({ name: 'utsavwish-hosting', private: true, type: 'module', dependencies }, null, 2)}\n`);
run('npm install --os=linux --cpu=x64 --libc=glibc --ignore-scripts --no-bin-links --no-audit --no-fund --no-package-lock', out);

// Browsers get their fonts from apps/web/dist. The server reads only the files named in fonts.ts, for pictures.
const source = fs.readFileSync(path.join(root, 'apps/server/src/lib/fonts.ts'), 'utf8');
const fonts = [...[...source.matchAll(/'([\w-]+)\/files\/([\w-]+)'/g)].map(([, id, file]) => [id, file]), ...[...source.matchAll(/noto\('([\w-]+)', '([\w-]+)'\)/g)].map(([, id, script]) => [id, `${id}-${script}-500-normal`])];
for (const [id, file] of fonts) for (const f of ['package.json', 'LICENSE', `files/${file}.woff2`]) fs.cpSync(path.join(root, 'node_modules/@fontsource', id, f), path.join(out, 'node_modules/@fontsource', id, f));

// People keep pages open while the site is updated, and those pages still ask for the parts of their own version.
// So the parts of the last five versions pushed stay available. current-parts.json names the parts of one version.
const parts = 'apps/web/dist/client/assets';
const git = (...args) => execFileSync('git', args, { cwd: root, maxBuffer: 2 ** 28, stdio: ['ignore', 'pipe', 'ignore'] });
const own = fs.readdirSync(path.join(out, parts)).sort();
fs.writeFileSync(path.join(out, 'current-parts.json'), `${JSON.stringify(own, null, 1)}\n`);
let kept = 0;
for (const commit of git('log', '-n', '5', '--format=%H', '--', `hosting/${parts}`).toString().split('\n').filter(Boolean)) {
  let names;
  try {
    names = JSON.parse(git('show', `${commit}:hosting/current-parts.json`).toString());
  } catch {
    names = git('ls-tree', '--name-only', `${commit}:hosting/${parts}`).toString().split('\n').filter(Boolean);
  }
  for (const name of names) {
    const file = path.join(out, parts, path.basename(name));
    if (fs.existsSync(file)) continue;
    fs.writeFileSync(file, git('show', `${commit}:hosting/${parts}/${name}`));
    kept++;
  }
}
console.log(`Kept ${kept} parts of earlier versions for pages that are still open`);

const list = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.relative(dir, path.join(e.parentPath, e.name))) : []);
const files = list(out).filter((f) => !/\.(d\.[cm]?ts|map)$|node_modules[\\/]\.package-lock\.json$/.test(f));
const native = files.filter((f) => /\.(node|dll|dylib|exe)$|\.so(\.|$)/.test(f));
if (native.length < 3 || native.some((f) => /win32|darwin|\.(dll|exe|dylib)$/.test(f))) throw new Error(`Wrong files for Linux: ${native.join(', ')}`);
if (files.some((f) => /^\.env/.test(path.basename(f)))) throw new Error('A settings file got into the package');

// Take over what changed, and remove finished files of the last version that are no longer part of it.
const target = path.join(root, 'hosting');
const now = new Set(files);
for (const part of ['apps', 'node_modules']) for (const f of list(path.join(target, part))) if (!now.has(path.join(part, f))) fs.unlinkSync(path.join(target, part, f));
for (const f of files) {
  fs.mkdirSync(path.dirname(path.join(target, f)), { recursive: true });
  fs.copyFileSync(path.join(out, f), path.join(target, f));
}
console.log(`Ready: hosting/ with ${files.length} files, ${Math.round(files.reduce((n, f) => n + fs.statSync(path.join(target, f)).size, 0) / 1048576)} MB. Linux files: ${native.map((f) => path.basename(f)).join(', ')}`);

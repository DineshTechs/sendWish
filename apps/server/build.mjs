// Bundles the server and the shared packages into dist/index.js. Libraries stay in node_modules.
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const here = import.meta.dirname;
await build({
  entryPoints: [path.join(here, 'src/index.ts')],
  outfile: path.join(here, 'dist/index.js'),
  bundle: true, platform: 'node', target: 'node22', format: 'esm', sourcemap: true, legalComments: 'none',
  plugins: [{
    name: 'libraries-outside',
    setup(b) {
      b.onResolve({ filter: /^[^./]/ }, (a) => (a.kind === 'entry-point' || a.path.startsWith('@sendwish/') || path.isAbsolute(a.path) ? null : { path: a.path, external: true }));
    },
  }],
});
console.log(`Server built, ${Math.round(fs.statSync(path.join(here, 'dist/index.js')).size / 1024)} KB`);

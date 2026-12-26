// npm start: runs the build of this computer, or the ready-made one in hosting/ on a server where nothing was built.
import fs from 'node:fs';

const built = new URL('../apps/server/dist/index.js', import.meta.url);
await import(fs.existsSync(built) ? built.href : new URL('../hosting/apps/server/dist/index.js', import.meta.url).href);

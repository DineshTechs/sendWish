// npm start: runs the build of this computer, or the ready-made one in hosting/ on a server where nothing was built.
import fs from 'node:fs';
import path from 'node:path';

const root = path.join(import.meta.dirname, '..');
const built = path.join(root, 'apps/server/dist/index.js');
let entry = built;
if (!fs.existsSync(built)) {
  entry = path.join(root, 'hosting/apps/server/dist/index.js');
  // Settings from a file outside the public folder. Values from the hosting panel win.
  const settings = path.join(root, '../.env.production');
  if (fs.existsSync(settings)) process.loadEnvFile(settings);
  console.log(`Starting the ready-made site. Settings file ${fs.existsSync(settings) ? 'found' : 'not found'}: ${settings}`);
}
await import(new URL(`file://${entry.replaceAll('\\', '/')}`).href);

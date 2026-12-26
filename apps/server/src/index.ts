import { createApp, finish } from './app';
import { config } from './lib/config';
import { db } from './lib/db';
import { log } from './lib/log';
import { startJobs } from './modules/maintenance';
import { startSchedule } from './modules/schedule';
import { addPages } from './web';

const app = createApp();
await addPages(app);
finish(app);
const server = app.listen(config.PORT, config.HOST, (error) => {
  if (error) {
    log.error({ err: error }, 'The server could not start');
    process.exit(1);
  }
  log.info(`UtsavWish is running at ${config.PUBLIC_URL} (port ${config.PORT}, ${config.NODE_ENV})`);
});
startJobs();
startSchedule();

let closing = false;
async function close(signal: string) {
  if (closing) return;
  closing = true;
  log.info(`${signal} received, closing`);
  setTimeout(() => process.exit(1), 10_000).unref();
  server.close(async () => {
    await db.$disconnect();
    process.exit(0);
  });
  server.closeIdleConnections();
}
process.on('SIGTERM', () => close('SIGTERM'));
process.on('SIGINT', () => close('SIGINT'));
process.on('unhandledRejection', (err) => log.error({ err }, 'Unhandled rejection'));

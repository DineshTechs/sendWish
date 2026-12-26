import { createRequire } from 'node:module';
import sharp from 'sharp';

// The drawing library starts one thread for every core of the machine, although it draws on the main one. On shared servers with
// many cores this passes the plan's thread limit and stops the whole site. The setting counts only if it is there before loading.
process.env.TOKIO_WORKER_THREADS ??= '1';
export const { Resvg } = createRequire(import.meta.url)('@resvg/resvg-js') as typeof import('@resvg/resvg-js');

// Pictures need far more memory than pages. One at a time, with one thread and no store of old results, keeps the site inside a small hosting plan.
sharp.cache(false);
sharp.concurrency(1);

let last: Promise<unknown> = Promise.resolve();
/** Runs picture work one job after another. A job must not wait for another job of its own. */
export function inTurn<T>(job: () => Promise<T>): Promise<T> {
  const next = last.then(job);
  last = next.catch(() => {});
  return next;
}

const MAX_BYTES = 40 * 1024 * 1024;
const ready = new Map<string, Buffer>();
const making = new Map<string, Promise<Buffer>>();
let bytes = 0;
/** Keeps finished pictures up to 40 MB, and makes each one only once even if several visitors ask at the same time. */
export function cachedPicture(key: string, make: () => Promise<Buffer>): Promise<Buffer> {
  const hit = ready.get(key);
  if (hit) return Promise.resolve(hit);
  const running = making.get(key);
  if (running) return running;
  const job = inTurn(make).then((picture) => {
    ready.set(key, picture);
    bytes += picture.length;
    for (const [old, { length }] of ready) {
      if (bytes <= MAX_BYTES) break;
      ready.delete(old);
      bytes -= length;
    }
    return picture;
  }).finally(() => making.delete(key));
  making.set(key, job);
  return job;
}

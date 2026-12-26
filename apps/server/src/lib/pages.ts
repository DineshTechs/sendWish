import { promisify } from 'node:util';
import { brotliCompress, constants } from 'node:zlib';
import { generation } from './cache';

/** Pages that look the same for every visitor with the same language, colours and place. Greetings, accounts, searches and the admin area are not here. */
const PUBLIC = /^(\/[a-z]{2})?(\/|\/(festivals|festival-calendar|wishes|greeting-templates|articles)(\/[a-z0-9-]+){0,2}|\/(memes|create|about-festivals|about|privacy|terms|disclaimer|contact)|\/[a-z0-9-]+-wishes)?$/;
const THEME = /^(dark|light)$/;
const PLACE = /^[A-Z]{2}\|([A-Z]{2,3})?\|[\w/+-]{2,60}$/;

export interface Look { theme: string; place: string }
/** The only two cookies a page depends on, and only in their proper form. */
export const lookOf = (cookies: Record<string, unknown> = {}): Look => {
  const [theme, place] = [String(cookies.sw_theme ?? ''), String(cookies.sw_prefs ?? '')];
  return { theme: THEME.test(theme) ? theme : '', place: PLACE.test(place) ? place : '' };
};
export const cookiesFor = (l: Look) => [l.theme && `sw_theme=${l.theme}`, l.place && `sw_prefs=${encodeURIComponent(l.place)}`].filter(Boolean).join('; ');
/** Null for pages that must be made for each visit. Addresses with a question mark are left out, because there is no end to them. */
export const pageKey = (url: string, l: Look) => (PUBLIC.test(url) ? `${url} ${l.theme} ${l.place}` : null);

const FRESH = 60_000;
const USABLE = 10 * 60_000;
const MAX_BYTES = 20 * 1024 * 1024;
const compress = promisify(brotliCompress);
interface Ready { body: Buffer; made: number; generation: number }
const ready = new Map<string, Ready>();
const making = new Map<string, Promise<Ready | null>>();
let bytes = 0;

function drop(key: string) {
  bytes -= ready.get(key)?.body.length ?? 0;
  ready.delete(key);
}
function refresh(key: string, make: () => Promise<string | null>): Promise<Ready | null> {
  // A page begun before an editor's change is not shared with visitors who come after it.
  const now = generation();
  const id = `${now} ${key}`;
  let job = making.get(id);
  if (!job) {
    job = (async () => {
      const html = await make();
      if (html === null) return null;
      const entry = { body: await compress(html, { params: { [constants.BROTLI_PARAM_QUALITY]: 5, [constants.BROTLI_PARAM_SIZE_HINT]: Buffer.byteLength(html) } }), made: Date.now(), generation: now };
      if (now === generation()) {
        drop(key);
        ready.set(key, entry);
        bytes += entry.body.length;
        for (const old of ready.keys()) if (bytes > MAX_BYTES) drop(old); else break;
      }
      return entry;
    })().finally(() => making.delete(id));
    making.set(id, job);
  }
  return job;
}

/**
 * The page as Brotli. For a minute the same copy serves everyone; after that, visitors still get it at once while a new one is made
 * in the background. `make` returns null when the page must not be kept, such as after an error.
 */
export async function readyPage(key: string, make: () => Promise<string | null>): Promise<Buffer | null> {
  const hit = ready.get(key);
  const age = hit && hit.generation === generation() ? Date.now() - hit.made : Infinity;
  if (hit && age < FRESH) return hit.body;
  const next = refresh(key, make);
  if (hit && age < USABLE) {
    next.catch(() => {});
    return hit.body;
  }
  return (await next)?.body ?? null;
}

import { splitLang } from '@sendwish/shared';
import type { LoaderFunctionArgs } from 'react-router';
import { getPrefs } from './prefs';
import { isBrowser } from './utils';

/** Set in the browser once the language is known. The server sends its messages in English. */
let phrases: Record<string, string> = {};
export const setPhrases = (p: Record<string, string>) => void (phrases = p);
const say = (s: string) => phrases[s] ?? s;

export class ApiError extends Error {
  constructor(public status: number, message: string, public code = 'error', public fields: Record<string, string> = {}) {
    super(message);
  }
}
type Query = Record<string, string | number | undefined | null | false>;
interface Options { method?: string; body?: unknown; headers?: Record<string, string>; query?: Query; signal?: AbortSignal; keepalive?: boolean }

export const withQuery = (path: string, query: Query = {}) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null && v !== false && v !== '') q.set(k, String(v));
  const s = q.toString();
  return s ? `${path}${path.includes('?') ? '&' : '?'}${s}` : path;
};

export async function api<T = void>(path: string, o: Options = {}): Promise<T> {
  const form = typeof FormData !== 'undefined' && o.body instanceof FormData;
  // Server rendering calls the same API over the local network interface.
  const base = isBrowser ? '' : process.env.SW_API_ORIGIN;
  const headers: Record<string, string> = { ...(o.body !== undefined && !form ? { 'content-type': 'application/json' } : {}), ...(isBrowser ? {} : { 'x-internal': process.env.SW_API_KEY ?? '' }), ...o.headers };
  let r: Response;
  try {
    r = await fetch(`${base}/api/v1${withQuery(path, o.query)}`, { method: o.method ?? (o.body === undefined ? 'GET' : 'POST'), headers, body: o.body === undefined ? undefined : form ? (o.body as FormData) : JSON.stringify(o.body), signal: o.signal, keepalive: o.keepalive });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ApiError(0, say('You seem to be offline. Check your connection and try again.'), 'offline');
  }
  if (r.status === 204) return undefined as T;
  const json = await r.json().catch(() => null);
  if (!r.ok || json === null) throw new ApiError(r.status, say(json?.error?.message ?? 'Something went wrong. Please try again.'), json?.error?.code, Object.fromEntries(Object.entries<string>(json?.error?.fields ?? {}).map(([k, v]) => [k, say(v)])));
  return json as T;
}

export type Loader = Pick<LoaderFunctionArgs, 'request' | 'params'>;
export const langOf = (request: Request) => splitLang(new URL(request.url).pathname).lang;

/** For route loaders: adds language and place, and turns API errors into page errors. */
export async function load<T>({ request }: Loader, path: string, query: Query = {}): Promise<T> {
  const { country, state, tz } = getPrefs(request);
  try {
    return await api<T>(path, { query: { lang: langOf(request), country, state, tz, ...query }, signal: isBrowser ? request.signal : undefined });
  } catch (e) {
    if (e instanceof ApiError) throw new Response(e.message, { status: e.status || 503, statusText: e.code });
    throw e;
  }
}

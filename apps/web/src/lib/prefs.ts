import { isBrowser } from './utils';

export interface Prefs { country: string; state: string; tz: string }
const COOKIE = 'sw_prefs';
export const cookieOf = (source: string, name: string) => source.split('; ').find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);

/** Country, state and time zone chosen by the visitor. A cookie, so the first page is already right. */
export function getPrefs(request?: Request, defaults = { country: 'IN', timezone: 'Asia/Kolkata' }): Prefs & { chosen: boolean } {
  const raw = cookieOf(isBrowser ? document.cookie : (request?.headers.get('cookie') ?? ''), COOKIE);
  let parts: string[] = [];
  try {
    parts = raw ? decodeURIComponent(raw).split('|') : [];
  } catch {
    /* damaged cookie */
  }
  const [country = '', state = '', tz = ''] = parts;
  const ok = /^[A-Z]{2}$/.test(country) && /^([A-Z]{2,3})?$/.test(state) && /^[\w/+-]{2,60}$/.test(tz);
  return ok ? { country, state, tz, chosen: true } : { country: defaults.country, state: '', tz: defaults.timezone, chosen: false };
}
export function setPrefs(p: Prefs) {
  document.cookie = `${COOKIE}=${encodeURIComponent([p.country, p.state, p.tz].join('|'))}; path=/; max-age=31536000; samesite=lax`;
}

/** Chosen by hand. Without it the server follows the language of the browser. */
export function setLanguage(code: string) {
  document.cookie = `sw_lang=${code}; path=/; max-age=31536000; samesite=lax`;
}

export type Theme = 'light' | 'dark' | 'system';
export const getTheme = (): Theme => (cookieOf(document.cookie, 'sw_theme') as Theme | undefined) ?? 'system';
export function setTheme(t: Theme) {
  document.cookie = `sw_theme=${t}; path=/; max-age=${t === 'system' ? 0 : 31536000}; samesite=lax`;
  if (t === 'system') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = t;
}

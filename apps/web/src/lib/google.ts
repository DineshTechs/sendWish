import { splitLang } from '@sendwish/shared';

/**
 * Google Analytics, only after the visitor agreed. Google's script also reports clicks, downloads and page changes by itself, so it is
 * switched off on every page whose address or links belong to one person: greetings, the share screen, accounts, the admin area and search results.
 */
const PRIVATE = /^\/(g|manage|account|signin|saved|admin)(\/|$)/;
const isPrivate = (u: URL | Location) => PRIVATE.test(splitLang(u.pathname).path) || new URLSearchParams(u.search).has('q');
/** Search words and message numbers stay here; where a visitor came from is what Google needs. */
const KEEP = /^(utm_\w+|gclid|festival)$/;
export function publicAddress(address: string) {
  const u = new URL(address);
  if (isPrivate(u)) return `${u.origin}/`;
  const q = new URLSearchParams([...u.searchParams].filter(([k]) => KEEP.test(k))).toString();
  return `${u.origin}${u.pathname}${q ? `?${q}` : ''}`;
}

type Layer = unknown[] & { push: (...x: unknown[]) => number };
let id = '';
let timer = 0;
let counted = '';
const off = (stop: boolean) => void ((window as unknown as Record<string, unknown>)[`ga-disable-${id}`] = stop);
function gtag(..._: unknown[]) {
  // Google's script reads the "arguments" object itself, not a list.
  // eslint-disable-next-line prefer-rest-params
  (window as unknown as { dataLayer: Layer }).dataLayer.push(arguments);
}

function start(measurementId: string) {
  id = measurementId;
  off(true);
  (window as unknown as { dataLayer: unknown[] }).dataLayer ??= [];
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  gtag('js', new Date());
  gtag('config', id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: publicAddress(location.href), page_referrer: referrer() });
  // Off before the address changes, so the script never reports the next page by itself. countOnGoogle turns it on again.
  for (const name of ['pushState', 'replaceState'] as const) {
    const change = history[name].bind(history);
    const bare = (u: URL | Location) => u.pathname + u.search;
    history[name] = (state, unused, url) => {
      if (url && bare(new URL(url, location.href)) !== bare(location)) off(true);
      change(state, unused, url);
    };
  }
  window.addEventListener('popstate', () => off(true), true);
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.append(script);
}
const referrer = () => {
  try {
    return document.referrer ? publicAddress(document.referrer) : '';
  } catch {
    return '';
  }
};

/** Call after each change of the address. Without consent it does nothing, or stops what was running. */
export function countOnGoogle(measurementId: string, agreed: boolean) {
  clearTimeout(timer);
  if (!measurementId || !agreed) {
    if (id) off(true);
    return;
  }
  if (isPrivate(location)) {
    counted = '';
    if (id) off(true);
    return;
  }
  if (!id) start(measurementId);
  // A moment later the title is the one of the new page, and the script has let the page change pass.
  timer = window.setTimeout(() => {
    off(false);
    if (counted === location.pathname) return;
    counted = location.pathname;
    const page = { page_location: publicAddress(location.href), page_title: document.title };
    gtag('set', page);
    gtag('event', 'page_view', page);
  }, 300);
}
/** For a screen that shows somebody's private link. Lasts until the next page. */
export function pauseGoogle() {
  clearTimeout(timer);
  if (id) off(true);
}
/** Removes Google's cookies when the visitor says no or takes back a yes. */
export function forgetGoogle() {
  const names = document.cookie.split('; ').map((c) => c.split('=')[0]!).filter((n) => /^_ga(_|$)/.test(n));
  const parts = location.hostname.split('.');
  for (const n of names) for (const domain of ['', ...parts.map((_, i) => `; domain=${parts.slice(i).join('.')}`)]) document.cookie = `${n}=; path=/; max-age=0${domain}`;
}

import { guard, isPrivate, publicAddress, type Counted } from './google-filter';

/** Google Analytics, only after the visitor agreed, never on private pages, and with every report checked by google-filter.ts. */
const counted: Counted = { waiting: new Set(), titles: new Map() };
let id = '';
let timer = 0;
let last = '';
const off = (stop: boolean) => void ((window as unknown as Record<string, unknown>)[`ga-disable-${id}`] = stop);
function gtag(..._: unknown[]) {
  // Google's script reads the "arguments" object itself, not a list.
  // eslint-disable-next-line prefer-rest-params
  (window as unknown as { dataLayer: unknown[] }).dataLayer.push(arguments);
}
function start(measurementId: string) {
  id = measurementId;
  guard(counted);
  off(true);
  (window as unknown as { dataLayer: unknown[] }).dataLayer ??= [];
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  gtag('js', new Date());
  gtag('config', id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.append(script);
}

/** Call after each change of the address. Without consent it does nothing, or stops what was running. */
export function countOnGoogle(measurementId: string, agreed: boolean) {
  clearTimeout(timer);
  if (!measurementId || !agreed || isPrivate(location)) {
    last = '';
    if (id) off(true);
    return;
  }
  if (!id) start(measurementId);
  // A moment later the title is the one of the new page.
  timer = window.setTimeout(() => {
    const { pathname } = location;
    counted.titles.set(pathname, document.title);
    if (last !== pathname) counted.waiting.add(pathname);
    off(false);
    // Google's script may report the page too, depending on the account. The filter lets one of the two through.
    if (last !== pathname) gtag('event', 'page_view', { page_location: publicAddress(location.href), page_title: document.title });
    last = pathname;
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

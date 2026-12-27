import { splitLang } from '@sendwish/shared';

/**
 * Google's script writes its own reports: page changes, clicks, downloads and searches, with full addresses. What it writes depends on
 * settings in the Google account, so nothing it writes is trusted. Every report passes through here before it leaves the browser.
 */
const PRIVATE = /^\/(g|manage|account|signin|saved|admin)(\/|$)/;
/** Pages whose address or links belong to one person, and searches. */
export const isPrivate = (u: { pathname: string; search: string }) => PRIVATE.test(splitLang(u.pathname).path) || new URLSearchParams(u.search).has('q');
const KEEP = /^(utm_\w+|gclid|festival)$/;
/** An address without anything private in it. For a private page only the name of the site is left. */
export function publicAddress(address: string) {
  let u: URL;
  try {
    u = new URL(address);
  } catch {
    return '';
  }
  if (isPrivate(u)) return `${u.origin}/`;
  const q = new URLSearchParams([...u.searchParams].filter(([k]) => KEEP.test(k))).toString();
  return `${u.origin}${u.pathname}${q ? `?${q}` : ''}`;
}

const EVENTS = new Set(['page_view', 'scroll', 'click', 'user_engagement', 'session_start', 'first_visit']);
const DETAILS = new Set(['epn.percent_scrolled', 'ep.link_domain', 'ep.outbound']);

export interface Counted { /** Public pages waiting for their one page_view, by path. */ waiting: Set<string>; titles: Map<string, string> }
/** Cleans the fields of one event. False when the event must not be sent. */
function clean(event: URLSearchParams, shared: URLSearchParams, counted: Counted) {
  const name = event.get('en') ?? shared.get('en');
  const page = event.get('dl') ?? shared.get('dl');
  if (!name || !EVENTS.has(name) || !page) return false;
  let u: URL;
  try {
    u = new URL(page);
  } catch {
    return false;
  }
  const title = counted.titles.get(u.pathname);
  // Only pages that were announced as public are known here.
  if (isPrivate(u) || title === undefined) return false;
  if (name === 'page_view' && !counted.waiting.delete(u.pathname)) return false;
  for (const fields of [event, shared]) {
    for (const key of [...fields.keys()]) if (/^(ep|epn|up|upn)\./.test(key) && !DETAILS.has(key)) fields.delete(key);
    if (fields.has('dl')) fields.set('dl', publicAddress(fields.get('dl')!));
    if (fields.has('dr')) fields.set('dr', publicAddress(fields.get('dr')!));
    if (fields.has('dt')) fields.set('dt', title);
  }
  return true;
}
/** The report as it may be sent, or null. */
export function filterReport(address: string, body: string, counted: Counted): { url: string; body: string } | null {
  const url = new URL(address);
  if (url.pathname !== '/g/collect') return null;
  const lines = body.split(/\r?\n/).filter(Boolean);
  if (!lines.length) return clean(url.searchParams, url.searchParams, counted) ? { url: url.href, body: '' } : null;
  const kept = lines.map((l) => new URLSearchParams(l)).filter((event) => clean(event, url.searchParams, counted));
  return kept.length ? { url: url.href, body: kept.map(String).join('\r\n') } : null;
}

const HOSTS = /(^|\.)(google-analytics\.com|analytics\.google\.com)$/;
const isReport = (address: string) => HOSTS.test(new URL(address, location.href).hostname);
/** Puts the filter in front of every way a script can send something. Pictures and frames are closed to Google by the security rules. */
export function guard(counted: Counted) {
  const text = (body: unknown) => (body === undefined || body === null ? '' : typeof body === 'string' ? body : null);
  const send = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const address = input instanceof Request ? input.url : String(input);
    if (!isReport(address)) return send(input, init);
    const body = input instanceof Request && input.body ? null : text(init?.body);
    const report = body === null ? null : filterReport(address, body, counted);
    return report ? send(report.url, { method: init?.method ?? 'POST', body: report.body || undefined, keepalive: init?.keepalive, credentials: init?.credentials, mode: 'no-cors' }) : new Response(null, { status: 204 });
  };
  const beacon = navigator.sendBeacon.bind(navigator);
  navigator.sendBeacon = (address, data) => {
    if (!isReport(String(address))) return beacon(address, data);
    const body = text(data);
    const report = body === null ? null : filterReport(String(address), body, counted);
    return report ? beacon(report.url, report.body || undefined) : true;
  };
  const open = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (this: XMLHttpRequest, method: string, address: string | URL, ...rest: unknown[]) {
    if (isReport(String(address))) throw new Error('Reports are not sent this way');
    return (open as (...x: unknown[]) => void).call(this, method, address, ...(rest.length ? rest : [true]));
  } as typeof open;
}

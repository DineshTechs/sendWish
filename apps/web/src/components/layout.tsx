import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router';
import { Toaster } from 'sonner';
import { splitLang, type SiteInfo } from '@sendwish/shared';
import { useLoaderData } from 'react-router';
import { AccountProvider } from '@/lib/account';
import { load, langOf, setPhrases, type Loader } from '@/lib/api';
import { countVisit, setConsent, useConsent } from '@/lib/consent';
import { countOnGoogle } from '@/lib/google';
import { LocaleProvider, useLocale, useT } from '@/lib/i18n';
import { Head } from '@/lib/seo';
import { isBrowser } from '@/lib/utils';
import { Footer } from './footer';
import { Header } from './header';
import { Button } from './ui/button';

let site: { lang: string; data: SiteInfo } | undefined;
export async function rootLoader(args: Loader) {
  const lang = langOf(args.request);
  // Site settings stay the same while a visitor moves between pages.
  if (isBrowser && site?.lang === lang) return site;
  const data = { lang, data: await load<SiteInfo>(args, '/site') };
  if (isBrowser) {
    site = data;
    setPhrases(data.data.strings);
  }
  return data;
}

function Consent() {
  const t = useT();
  const { googleAnalytics } = useLocale().site;
  const { answer, google } = useConsent();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready || (answer && (answer === 'no' || google || !googleAnalytics))) return null;
  return (
    <aside aria-label={t('Statistics')} className="no-print fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-2xl flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-line bg-surface p-4 shadow-lift sm:inset-x-4">
      <p className="min-w-60 flex-1">{googleAnalytics ? t('May we count this visit with Google Analytics? It uses cookies. Your name, messages and greeting links are never sent.') : t('May we count this visit? Only totals are kept, never your name or address.')}{' '}<Link to="/privacy" className="link">{t('Privacy policy')}</Link></p>
      <div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => setConsent('no', false)}>{t('No thanks')}</Button><Button size="sm" variant="outline" onClick={() => setConsent('yes', Boolean(googleAnalytics))}>{t('Yes, count it')}</Button></div>
    </aside>
  );
}
function Banner() {
  const t = useT();
  const { banner } = useLocale().site;
  const [closed, setClosed] = useState(false);
  if (!banner.visible || !banner.text || closed) return null;
  return (
    <div className="no-print flex items-center bg-[#4a1259] text-white">
      <p className="wrap py-2.5 text-center">{banner.link ? <a href={banner.link} className="underline underline-offset-4">{banner.text}</a> : banner.text}</p>
      <button type="button" onClick={() => setClosed(true)} aria-label={t('Close')} className="grid size-11 shrink-0 place-items-center"><X className="size-5" /></button>
    </div>
  );
}
/** bare pages (the greeting itself) bring their own frame. */
export function Layout() {
  const loaded = useLoaderData() as { lang: string; data: SiteInfo };
  // The first page arrives with its data, so the loader above does not run for it.
  useEffect(() => setPhrases(loaded.data.strings), [loaded]);
  return (
    <LocaleProvider value={{ lang: loaded.lang, site: loaded.data }}>
      <AccountProvider><Frame /></AccountProvider>
    </LocaleProvider>
  );
}
function Frame() {
  const t = useT();
  const { pathname, search } = useLocation();
  const { state } = useNavigation();
  const { lang, site: { googleAnalytics } } = useLocale();
  const { answer, google } = useConsent();
  const bare = /^\/g\//.test(splitLang(pathname).path);
  useEffect(() => countVisit(splitLang(pathname).path, lang), [pathname, lang, answer]);
  useEffect(() => countOnGoogle(googleAnalytics, answer === 'yes' && google === true), [pathname, search, googleAnalytics, answer, google]);
  return (
    <>
      <Head />
      {state === 'loading' && <div role="progressbar" aria-label={t('Loading')} className="fixed inset-x-0 top-0 z-50 h-1 origin-left animate-[load_6s_cubic-bezier(.1,.7,.1,1)_forwards] bg-gold" />}
      {bare ? <Outlet /> : <><Banner /><Header /><main id="main" tabIndex={-1} className="outline-none"><Outlet /></main><Footer /></>}
      {/* Never ask on top of a greeting or its creator; nothing is counted there until there is an answer. */}
      {!bare && splitLang(pathname).path !== '/create' && <Consent />}
      <Toaster position="top-center" toastOptions={{ style: { background: 'var(--surface)', color: 'var(--ink)', border: '1px solid var(--line)', fontFamily: 'inherit', fontSize: '1rem' } }} />
      <ScrollRestoration />
    </>
  );
}

import { isRouteErrorResponse, Link, useRouteError, useRouteLoaderData } from 'react-router';
import type { SiteInfo } from '@sendwish/shared';
import { Button } from '@/components/ui/button';
import { translator } from '@/lib/i18n';
import { partMissing, useReloadWhenBack } from '@/lib/new-version';
import { Head } from '@/lib/seo';

/** Drawn in the page itself, so it shows even when nothing else can be loaded. */
const Lamp = () => (
  <svg viewBox="0 0 240 180" width={240} height={180} aria-hidden className="mx-auto rounded-3xl">
    <rect width="240" height="180" fill="#4a1259" />
    <circle cx="120" cy="66" r="52" fill="#ffcf4a" opacity=".18" /><circle cx="120" cy="66" r="34" fill="#ffcf4a" opacity=".22" />
    <path d="M66 100c10 28 32 42 54 42s44-14 54-42c-16 8-35 11-54 11s-38-3-54-11Z" fill="#ff9d1e" />
    <path d="M66 100c16-8 35-11 54-11s38 3 54 11c-16 8-35 11-54 11s-38-3-54-11Z" fill="#ffcf4a" />
    <path d="M120 24c19 25 25 38 25 49a25 25 0 0 1-50 0c0-11 6-24 25-49Z" fill="#ffe39a" /><path d="M120 50c11 14 14 21 14 28a14 14 0 0 1-28 0c0-7 3-14 14-28Z" fill="#e8336d" />
  </svg>
);

export function ErrorPage() {
  const error = useRouteError();
  const root = useRouteLoaderData('root') as { data: SiteInfo } | undefined;
  const t = translator(root?.data.strings ?? {});
  const status = isRouteErrorResponse(error) ? error.status : 500;
  const gone = status === 410;
  const missing = status === 404;
  const away = [0, 502, 503, 504].includes(status) || partMissing(error);
  const title = gone ? t('greeting.expired') : missing ? t('We could not find that page') : away ? t('We cannot reach the site right now') : t('Something went wrong');
  const text = gone ? t('greeting.expiredText') : missing ? t('The address may be mistyped, or the page may have moved.') : away ? t('This page opens by itself as soon as the connection is back.') : t('Please try again. If it keeps happening, tell us through the contact page.');
  useReloadWhenBack(away);
  return (
    <div className="wrap grid min-h-[70vh] place-items-center py-16 text-center">
      {root ? <Head override={{ title, noindex: true }} /> : null}
      <div>
        <Lamp />
        <h1 className="mt-7 text-[clamp(2rem,5vw,3rem)]">{title}</h1>
        <p role="status" className="mx-auto mt-3 max-w-[46ch] text-lg text-muted">{text}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {!away && <Button asChild size="lg"><Link to="/create">{t('nav.create')}</Link></Button>}
          {missing || gone ? <Button asChild size="lg" variant="outline"><Link to="/">{t('Go to the homepage')}</Link></Button> : <Button size="lg" variant={away ? 'primary' : 'outline'} onClick={() => window.location.reload()}>{t('Try again')}</Button>}
        </div>
      </div>
    </div>
  );
}

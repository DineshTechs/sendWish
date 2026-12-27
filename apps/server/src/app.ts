import { isIP } from 'node:net';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { config, isProd, isTest } from './lib/config';
import { errorHandler, notFound } from './lib/http';
import { log } from './lib/log';
import { cachedPicture, inTurn } from './lib/pictures';
import { limit, sameOrigin } from './lib/security';
import { UPLOAD_DIR, usesBucket } from './lib/storage';
import { loadUser } from './modules/accounts';
import { api } from './modules/api.routes';
import { festivalDetail, placeFrom } from './modules/festivals';
import { findOpen, toView } from './modules/greetings';
import { UI } from '@sendwish/content';
import { LANGUAGE_CODES } from '@sendwish/shared';
import { LAYOUTS, MOTIF_IDS, PALETTE_IDS } from '@sendwish/templates';
import { renderFestivalPicture, renderGreeting, renderPageImage, sceneSvg, tileSvg, toPreviewJpeg } from './modules/images';
import { pictureCard } from './modules/library';
import { indexNowKey, robots, sitemap } from './modules/seo';
import { getSettings } from './modules/site';

/** Everything except the pages themselves, which web.ts adds. Tests use this part alone. */
export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.TRUST_PROXY);
  const ipHeader = config.CLIENT_IP_HEADER;
  if (ipHeader) app.use((req, _res, next) => {
    const ip = req.get(ipHeader)?.trim() ?? '';
    if (isIP(ip)) Object.defineProperty(req, 'ip', { value: ip, configurable: true });
    next();
  });
  // Google's addresses are allowed on pages only while Google Analytics is set up.
  app.use(async (req, res, next) => {
    if (isProd && req.method === 'GET' && req.get('accept')?.includes('text/html')) res.locals.google = Boolean((await getSettings().catch(() => null))?.seo.googleAnalytics);
    next();
  });
  const google = (sources: string) => (_req: unknown, res: unknown) => ((res as { locals: { google?: boolean } }).locals.google ? sources : "'self'");
  const media = usesBucket ? new URL(config.S3_PUBLIC_URL!).origin : null;
  app.use(helmet({
    contentSecurityPolicy: isProd ? {
      useDefaults: false,
      directives: {
        defaultSrc: ["'self'"], baseUri: ["'none'"], objectSrc: ["'none'"], frameAncestors: ["'self'"], formAction: ["'self'"],
        scriptSrc: ["'self'", google('https://*.googletagmanager.com')], styleSrc: ["'self'", "'unsafe-inline'"], fontSrc: ["'self'", 'data:'], connectSrc: ["'self'", google('https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com')], workerSrc: ["'self'"], manifestSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'blob:', google('https://*.google-analytics.com https://*.googletagmanager.com'), ...(media ? [media] : [])],
        ...(config.PUBLIC_URL.startsWith('https:') ? { upgradeInsecureRequests: [] } : {}),
      },
    } : false,
    strictTransportSecurity: config.PUBLIC_URL.startsWith('https:'),
    crossOriginEmbedderPolicy: false,
    // Share buttons and previews open the site from other pages.
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    // Greeting addresses are private, so they are not passed on to other sites.
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  }));
  app.use((_req, res, next) => {
    res.set('permissions-policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    next();
  });
  if (!isTest) app.use(pinoHttp({ logger: log, autoLogging: { ignore: (req) => isProd === false || req.url === '/api/v1/health' }, serializers: { req: (r) => ({ method: r.method, url: r.url.split('?')[0].replace(/\/(g|greetings|manage)\/[\w-]{8,}/, '/$1/…') }) } }));
  app.use(compression());
  app.use(cookieParser());

  if (!usesBucket) app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '365d', immutable: true, index: false, dotfiles: 'ignore', setHeaders: (res) => res.set('content-security-policy', "default-src 'none'") }), () => { throw notFound('File'); });

  app.use('/api/v1', limit(600, 10), sameOrigin, express.json({ limit: '5mb' }), loadUser, api);
  app.use('/api', () => { throw notFound('Address'); });

  // Drawings for lists. The address describes the picture completely, so browsers may keep it.
  const known = (list: readonly string[], value: unknown) => {
    if (!list.includes(String(value))) throw notFound('Picture');
    return String(value);
  };
  const forever = 'public, max-age=31536000, immutable';
  app.get('/art/v1/tile/:scene/:palette.svg', (req, res) => void res.type('svg').set('cache-control', forever).send(tileSvg(known(MOTIF_IDS, req.params.scene), known(PALETTE_IDS, req.params.palette), 480, 360)));
  app.get('/art/v1/card/:scene/:palette/:layout/:tone.svg', (req, res) => void res.type('svg').set('cache-control', forever).send(
    sceneSvg({ scene: known(MOTIF_IDS, req.params.scene), palette: known(PALETTE_IDS, req.params.palette), layout: known(LAYOUTS, req.params.layout) as 'spread', tone: known(['dark', 'light'], req.params.tone) as 'dark' }, 1080, 1350)));

  // Pictures for link previews. Crawlers fetch them, so they have a generous limit and stay in the browser cache for an hour.
  const images = limit(120, 10);
  const hour = 'public, max-age=3600';
  const pictureLang = (v: unknown) => (LANGUAGE_CODES.includes(String(v)) ? String(v) : 'en');
  app.get('/og/greeting/:token.jpg', images, async (req, res) => {
    const g = toView(await findOpen(String(req.params.token).slice(0, 40)));
    res.type('jpeg').set('cache-control', hour).send(await inTurn(async () => toPreviewJpeg(await renderGreeting(g, 'og'))));
  });
  app.get('/og/festival/:slug.jpg', images, async (req, res) => {
    const lang = pictureLang(req.query.lang);
    const f = await festivalDetail(String(req.params.slug), placeFrom({}), lang);
    res.type('jpeg').set('cache-control', hour).send(await cachedPicture(`f:${lang}:${f.slug}:${f.updatedAt}`, () => renderPageImage(f.name, f.greeting, f.scene, f.palette, lang)));
  });
  // Pictures with the festival in their address, for the pages themselves and for image search.
  app.get(['/images/:file.jpg', '/images/:lang/:file.jpg'], limit(900, 10), async (req, res) => {
    const lang = pictureLang(req.params.lang);
    const [, slug, index] = /^(.+?)-wishes(?:-([1-4]))?$/.exec(String(req.params.file)) ?? [];
    if (!slug) throw notFound('Picture');
    const f = await festivalDetail(slug, placeFrom({}), lang);
    const { siteName } = await getSettings();
    const image = await cachedPicture(`i:${lang}:${slug}:${index ?? 0}:${f.updatedAt}:${siteName}`, async () => (index ? toPreviewJpeg(await renderGreeting(await pictureCard(slug, Number(index) - 1, lang), 'card')) : renderFestivalPicture(f.greeting, f.scene, f.palette, lang)));
    res.type('jpeg').set('cache-control', 'public, max-age=86400').send(image);
  });
  app.get('/og/calendar/:year{/:month}.jpg', images, async (req, res) => {
    const lang = pictureLang(req.query.lang);
    const [year, month] = [Number(req.params.year), Number(req.params.month ?? 0)];
    if (!Number.isInteger(year) || year < 1950 || year > 2100 || !Number.isInteger(month) || month < 0 || month > 12) throw notFound('Picture');
    const { siteName } = await getSettings();
    const title = month ? new Intl.DateTimeFormat(`${lang}-IN-u-nu-latn`, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(year, month - 1, 15)) : String(year);
    const label = lang === 'en' ? 'Festival calendar' : (UI[lang]?.['Festival calendar'] ?? 'Festival calendar');
    res.type('jpeg').set('cache-control', hour).send(await cachedPicture(`c:${lang}:${year}:${month}:${siteName}`, () => renderPageImage(`${label} ${title}`, siteName, 'lights', 'marigold', lang)));
  });
  app.get('/og/site.jpg', images, async (req, res) => {
    const s = await getSettings();
    const lang = pictureLang(req.query.lang);
    res.type('jpeg').set('cache-control', hour).send(await cachedPicture(`s:${lang}:${s.siteName}`, () => renderPageImage(s.siteName, UI[lang]?.['Greeting cards'] ?? 'Festivals, wishes and greeting cards', 'lights', 'marigold', lang)));
  });
  app.get(`/${indexNowKey}.txt`, (_req, res) => void res.type('text/plain').send(indexNowKey));
  app.get('/robots.txt', async (_req, res) => void res.type('text/plain').send(await robots()));
  app.get('/sitemap.xml', async (_req, res) => void res.type('application/xml').send(await sitemap()));
  return app;
}
export const finish = (app: express.Express) => app.use(errorHandler);

import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { brotliDecompress } from 'node:zlib';
import express, { type Express, type Request as Req } from 'express';
import { config, INTERNAL_KEY, isProd, ROOT } from './lib/config';
import { log } from './lib/log';
import { cookiesFor, lookOf, pageKey, readyPage } from './lib/pages';
import { getLanguages } from './modules/site';
import { splitLang, withLang } from '@sendwish/shared';

const WEB = path.join(ROOT, 'apps/web');
const decompress = promisify(brotliDecompress);
interface Rendered { status: number; redirect?: string; html: string; head: string; state: string; attributes: string }
type Render = (request: Request, onError: (e: unknown) => void) => Promise<Rendered>;

const FROM_SEARCH = /^(https?:\/\/([\w-]+\.)*(google|bing|yahoo|duckduckgo|yandex|ecosia|brave)\.|android-app:\/\/com\.google)/;
/**
 * The language a visitor should see at an address without one: their own choice, else the first language of their
 * browser that the site has. Search engines send no language, so they get English there and find the others through
 * the hreflang links. A visitor who picked a search result stays on the page they picked.
 */
export function languageFor(req: Pick<Req, 'get' | 'cookies'>, enabled: string[]): string {
  const chosen = req.cookies?.sw_lang;
  if (enabled.includes(chosen)) return chosen;
  if (FROM_SEARCH.test(req.get('referer') ?? '')) return 'en';
  const wanted = (req.get('accept-language') ?? '').slice(0, 500).split(',').map((part, i) => {
    const [tag = '', ...options] = part.trim().toLowerCase().split(';');
    const q = Number(options.find((o) => o.trim().startsWith('q='))?.split('=')[1] ?? 1);
    return { code: tag.split('-')[0]!, q: Number.isFinite(q) ? q : 0, i };
  });
  return wanted.filter((w) => w.q > 0 && enabled.includes(w.code)).sort((a, b) => b.q - a.q || a.i - b.i)[0]?.code ?? 'en';
}

const toWeb = (req: Req) => new Request(new URL(req.originalUrl.replace(/^\/{2,}/, '/'), config.PUBLIC_URL), { headers: { cookie: cookiesFor(lookOf(req.cookies)) } });

/** Adds the server-rendered pages. In development Vite compiles them on the fly. */
export async function addPages(app: Express) {
  process.env.SW_API_ORIGIN = `http://127.0.0.1:${config.PORT}`;
  process.env.SW_API_KEY = INTERNAL_KEY;
  let page: (url: string) => Promise<{ template: string; render: Render }>;
  let fix: (e: Error) => void = () => {};

  if (isProd) {
    const client = path.join(WEB, 'dist/client');
    const template = fs.readFileSync(path.join(client, 'index.html'), 'utf8');
    const { render } = (await import(/* @vite-ignore */ `file://${path.join(WEB, 'dist/server/entry-server.js').replaceAll('\\', '/')}`)) as { render: Render };
    app.use('/assets', express.static(path.join(client, 'assets'), { maxAge: '365d', immutable: true, index: false }), (_req, res) => void res.status(404).set('cache-control', 'no-store').end());
    app.use(express.static(client, { index: false, maxAge: '1h', setHeaders: (res, file) => { if (/sw\.js$/.test(file)) res.set('cache-control', 'no-cache'); } }));
    page = async () => ({ template, render });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({ configFile: path.join(WEB, 'vite.config.ts'), root: WEB, server: { middlewareMode: true, hmr: { port: config.PORT + 20000 } }, appType: 'custom' });
    app.use(vite.middlewares);
    fix = (e) => vite.ssrFixStacktrace(e);
    page = async (url) => ({ template: await vite.transformIndexHtml(url, fs.readFileSync(path.join(WEB, 'index.html'), 'utf8')), render: ((await vite.ssrLoadModule('/src/entry-server.tsx')) as { render: Render }).render });
  }

  app.get('/{*path}', async (req, res) => {
    // One address per page: no slash at the end.
    if (req.path.length > 1 && req.path.endsWith('/')) return void res.redirect(301, `/${req.path.replace(/^\/+|\/+$/g, '')}${req.url.slice(req.path.length)}`);
    if (/\.\w{2,5}$/.test(req.path)) return void res.status(404).type('text/plain').send('Not found');
    const report = (e: unknown) => {
      if (e instanceof Error) fix(e);
      log.error({ err: e, path: req.path.replace(/\/(g|manage)\/.*/, '/$1/…') }, 'Page could not be rendered');
    };
    try {
      const { lang, path: plain } = splitLang(req.path);
      if (lang === 'en' && !/^\/(admin|en)(\/|$)/.test(plain)) {
        res.vary('Accept-Language').vary('Cookie');
        const best = languageFor(req, (await getLanguages()).map((l) => l.code));
        if (best !== 'en') return void res.set('cache-control', 'private, no-store').redirect(302, withLang(plain, best) + req.originalUrl.slice(req.path.length));
      }
      // Functions as replacements, so "$" in a message is not treated as a pattern.
      const fill = (template: string, r: Rendered) => template.replace('<html lang="en">', () => `<html ${r.attributes}>`).replace('<!--head-->', () => r.head).replace('<!--app-->', () => r.html).replace('<!--state-->', () => r.state);
      const { template, render } = await page(req.originalUrl);
      const key = isProd ? pageKey(req.originalUrl, lookOf(req.cookies)) : null;
      let made: Rendered | undefined;
      if (key) {
        const body = await readyPage(key, async () => {
          made = await render(toWeb(req), report);
          return made.status === 200 && !made.redirect ? fill(template, made) : null;
        });
        if (body) {
          res.set('cache-control', 'private, no-cache').vary('Accept-Encoding').type('html');
          if (req.acceptsEncodings('br')) return void res.set('content-encoding', 'br').send(body);
          return void res.send(await decompress(body));
        }
      }
      const r = made ?? (await render(toWeb(req), report));
      if (r.redirect) return void res.redirect(r.status, r.redirect);
      const greeting = /^(\/[a-z]{2})?\/(g|manage)\//.test(req.path);
      if (greeting) res.set('referrer-policy', 'origin');
      res.status(r.status).set('cache-control', greeting ? 'private, no-store' : 'private, no-cache').type('html').send(fill(template, r));
    } catch (e) {
      report(e);
      res.status(500).type('html').send('<!doctype html><meta charset="utf-8"><title>Something went wrong</title><meta name="viewport" content="width=device-width"><body style="font:1.1rem system-ui;padding:3rem;max-width:40rem;margin:auto"><h1>Something went wrong</h1><p>Please try again in a moment.</p>');
    }
  });
}

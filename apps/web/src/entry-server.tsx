import muktaFont from '@fontsource/mukta/files/mukta-latin-400-normal.woff2?url';
import rozhaFont from '@fontsource/rozha-one/files/rozha-one-latin-400-normal.woff2?url';
import { languageInfo, splitLang } from '@sendwish/shared';
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { createStaticHandler, createStaticRouter, isRouteErrorResponse, StaticRouterProvider } from 'react-router';
import { cookieOf } from './lib/prefs';
import { HeadSink } from './lib/seo';
import { routes } from './routes';

export interface Rendered { status: number; redirect?: string; html: string; head: string; state: string; attributes: string }

const handlers = new Map<string, ReturnType<typeof createStaticHandler>>();
function handlerFor(basename: string) {
  let h = handlers.get(basename);
  if (!h) handlers.set(basename, (h = createStaticHandler(routes, { basename })));
  return h;
}
const attributesFor = (request: Request, lang: string) => {
  const info = languageInfo(lang);
  const theme = cookieOf(request.headers.get('cookie') ?? '', 'sw_theme');
  const own = info.font === 'Mukta' ? '' : ` style="--display:'${info.font}';--body:'${info.font}';--leading:${Math.min(info.leading, 2.1)}"`;
  return `lang="${info.code}" dir="${info.dir}"${theme === 'dark' || theme === 'light' ? ` data-theme="${theme}"` : ''}${own}`;
};
const fonts = [rozhaFont, muktaFont].map((href) => `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin />`).join('');

export async function render(request: Request, onError: (e: unknown) => void): Promise<Rendered> {
  const { pathname } = new URL(request.url);
  const { lang } = splitLang(pathname);
  if (/^\/admin(\/|$)/.test(pathname)) return { status: 200, html: '', head: '<title data-head>Admin</title><meta name="robots" content="noindex, nofollow" />', state: '', attributes: attributesFor(request, 'en') };
  const handler = handlerFor(lang === 'en' ? '/' : `/${lang}`);
  const context = await handler.query(request);
  if (context instanceof Response) return { status: context.status, redirect: context.headers.get('location') ?? '/', html: '', head: '', state: '', attributes: '' };
  const errors = context.errors && Object.fromEntries(Object.entries(context.errors).map(([k, e]) => {
    if (isRouteErrorResponse(e)) return [k, { status: e.status, statusText: e.statusText, data: String(e.data ?? '') }];
    onError(e);
    // Details stay in the server log.
    return [k, { status: 500, statusText: 'error', data: '' }];
  }));
  const router = createStaticRouter(handler.dataRoutes, context);
  const sink = { html: '' };
  const html = renderToString(
    <StrictMode><HeadSink value={sink}><StaticRouterProvider router={router} context={context} hydrate={false} /></HeadSink></StrictMode>,

  );
  // A browser set to English may translate a Hindi page back by itself. The visitor chose the language, so it stays.
  const state = JSON.stringify({ loaderData: context.loaderData, errors }).replaceAll('<', '\\u003c');
  return { status: context.statusCode, html, head: `${fonts}${lang === 'en' ? '' : '<meta name="google" content="notranslate" />'}\n    ${sink.html || '<title data-head>UtsavWish</title><meta name="robots" content="noindex" />'}`, state: `<script id="state" type="application/json">${state}</script>`, attributes: `${attributesFor(request, lang)}${lang === 'en' ? '' : ' translate="no"'}` };
}

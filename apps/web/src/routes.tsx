import type { ComponentType } from 'react';
import type { RouteObject } from 'react-router';
import { Layout, rootLoader } from './components/layout';
import type { MetaFn } from './lib/seo';
import { ErrorPage } from './pages/error';

interface PageModule { default: ComponentType; loader?: any; meta?: MetaFn; shouldRevalidate?: any }
const page = (load: () => Promise<PageModule>) => async () => {
  const m = await load();
  return { Component: m.default, loader: m.loader, handle: { meta: m.meta, needsData: Boolean(m.loader) }, ...(m.shouldRevalidate ? { shouldRevalidate: m.shouldRevalidate } : {}) };
};

export const routes: RouteObject[] = [
  {
    id: 'root', path: '/', loader: rootLoader, Component: Layout, ErrorBoundary: ErrorPage, shouldRevalidate: () => false, HydrateFallback: () => null,
    children: [
      {
        ErrorBoundary: ErrorPage,
        children: [
          { index: true, lazy: page(() => import('./pages/home')) },
          { path: 'festivals', lazy: page(() => import('./pages/festivals')) },
          { path: 'festivals/category/:category', lazy: page(() => import('./pages/festivals')) },
          { path: 'festivals/:slug', lazy: page(() => import('./pages/festival')) },
          { path: 'festival-calendar', lazy: page(() => import('./pages/calendar')) },
          { path: 'festival-calendar/:year', lazy: page(() => import('./pages/calendar')) },
          { path: 'festival-calendar/:year/:month', lazy: page(() => import('./pages/calendar')) },
          { path: 'wishes', lazy: page(() => import('./pages/wishes')) },
          { path: 'wishes/:slug', lazy: page(() => import('./pages/by-address')) },
          { path: 'greeting-templates', lazy: page(() => import('./pages/templates')) },
          { path: 'greeting-templates/:slug', lazy: page(() => import('./pages/templates')) },
          { path: 'memes', lazy: page(() => import('./pages/memes')) },
          { path: 'create', lazy: page(() => import('./pages/create')) },
          { path: 'g/:token', lazy: page(() => import('./pages/greeting')) },
          { path: 'manage/:token', lazy: page(() => import('./pages/manage')) },
          { path: 'saved', lazy: page(() => import('./pages/saved')) },
          { path: 'signin', lazy: page(() => import('./pages/signin')) },
          { path: 'account', lazy: page(() => import('./pages/account')) },
          { path: 'search', lazy: page(() => import('./pages/search')) },
          { path: 'about-festivals', lazy: page(() => import('./pages/about-festivals')) },
          { path: 'articles', lazy: page(() => import('./pages/articles')) },
          { path: 'articles/:slug', lazy: page(() => import('./pages/article')) },
          { path: ':page', lazy: page(() => import('./pages/by-address')) },
          { path: '*', loader: () => { throw new Response('Page not found', { status: 404 }); }, Component: () => null },
        ],
      },
    ],
  },
];

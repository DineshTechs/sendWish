import './styles.css';
import { watchInstall } from '@/components/install-button';
import { partMissing, reloadWhenBack } from '@/lib/new-version';
import { splitLang } from '@sendwish/shared';
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { createBrowserRouter, matchRoutes, UNSAFE_ErrorResponseImpl as ErrorResponse } from 'react-router';
import { RouterProvider } from 'react-router/dom';

watchInstall();
const container = document.getElementById('root')!;

async function start() {
  if (/^\/admin(\/|$)/.test(location.pathname)) {
    const { AdminApp } = await import('./admin/app');
    createRoot(container).render(<StrictMode><AdminApp /></StrictMode>);
    return;
  }
  const { routes } = await import('./routes');
  const { lang } = splitLang(location.pathname);
  const basename = lang === 'en' ? '/' : `/${lang}`;
  const text = document.getElementById('state')?.textContent;
  const state = text ? JSON.parse(text) : null;
  if (state?.errors) for (const [k, e] of Object.entries<any>(state.errors)) state.errors[k] = new ErrorResponse(e.status, e.statusText, e.data, false);
  // The matched page has to be loaded before React can take over the server's markup.
  for (const { route } of matchRoutes(routes, location, basename) ?? []) {
    if (typeof route.lazy !== 'function') continue;
    const loaded = await route.lazy();
    Object.assign(route, loaded);
    delete route.lazy;
  }
  const router = createBrowserRouter(routes, { basename, hydrationData: state ?? undefined });
  const app = <StrictMode><RouterProvider router={router} /></StrictMode>;
  if (state) hydrateRoot(container, app);
  else createRoot(container).render(app);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
}
// Without its first part the page would stay empty (admin) or not react to taps.
start().catch((error) => {
  if (partMissing(error)) reloadWhenBack();
  throw error;
});

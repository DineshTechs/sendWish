import type { SiteInfo } from '@sendwish/shared';
import { Activity as Pulse, FileText, Flag, Home, Images, Languages as Globe, LayoutDashboard, Link2, LogOut, Menu, MessageSquareQuote, PartyPopper, SearchCheck, Settings, Shapes, Users as People } from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useState, type ComponentType } from 'react';
import { createBrowserRouter, NavLink, Outlet, useLocation, useRouteError, type RouteObject } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { Toaster } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Field, Input } from '@/components/ui/form';
import { AccountProvider, useAccount } from '@/lib/account';
import { api } from '@/lib/api';
import { LocaleProvider, useSite } from '@/lib/i18n';
import { partMissing, useReloadWhenBack } from '@/lib/new-version';
import { cn } from '@/lib/utils';
import { useAuthForm } from '@/pages/signin';
import { Loading, useMay } from './kit';
import { Homepage, Languages, Pages } from './pages/content';
import Dashboard from './pages/dashboard';
import { Activity, Reports, Users } from './pages/people';
import { SearchEngines } from './pages/search-engines';
import { Categories, SettingsPage, SourceLinks } from './pages/settings';

const Festivals = lazy(() => import('./pages/festivals'));
const FestivalEdit = lazy(() => import('./pages/festival-edit'));
const Wishes = lazy(() => import('./pages/wishes'));
const Templates = lazy(() => import('./pages/templates'));

interface Item { to: string; label: string; may: string; icon: ComponentType<{ className?: string }>; page: ComponentType }
const ITEMS: Item[] = [
  { to: '/', label: 'Overview', may: 'analytics.view', icon: LayoutDashboard, page: Dashboard }, { to: '/festivals', label: 'Festivals', may: 'festivals.view', icon: PartyPopper, page: Festivals }, { to: '/categories', label: 'Categories', may: 'festivals.view', icon: Shapes, page: Categories },
  { to: '/messages', label: 'Messages', may: 'wishes.edit', icon: MessageSquareQuote, page: Wishes }, { to: '/templates', label: 'Templates', may: 'templates.edit', icon: Images, page: Templates }, { to: '/homepage', label: 'Homepage', may: 'content.edit', icon: Home, page: Homepage },
  { to: '/pages', label: 'Articles and pages', may: 'content.edit', icon: FileText, page: Pages }, { to: '/languages', label: 'Languages', may: 'content.edit', icon: Globe, page: Languages }, { to: '/sources', label: 'Source links', may: 'festivals.view', icon: Link2, page: SourceLinks },
  { to: '/reports', label: 'Reports', may: 'reports.manage', icon: Flag, page: Reports }, { to: '/people', label: 'People', may: 'users.manage', icon: People, page: Users }, { to: '/activity', label: 'Activity', may: 'users.manage', icon: Pulse, page: Activity }, { to: '/search-engines', label: 'Google and Bing', may: 'settings.edit', icon: SearchCheck, page: SearchEngines }, { to: '/settings', label: 'Settings', may: 'settings.edit', icon: Settings, page: SettingsPage },
];

function SignIn() {
  const { setUser } = useAccount();
  const { errors, busy, submit } = useAuthForm(setUser);
  return (
    <main className="grid min-h-dvh place-items-center p-5">
      <form noValidate className="w-full max-w-sm space-y-5 rounded-3xl border border-line bg-surface p-7 shadow-card" onSubmit={(e) => { e.preventDefault(); void submit('/auth/signin', Object.fromEntries(new FormData(e.currentTarget))); }}>
        <h1 className="text-3xl">Admin sign in</h1>
        <Field label="Email address" error={errors.email}>{(p) => <Input {...p} name="email" type="email" autoComplete="username" />}</Field>
        <Field label="Password" error={errors.password}>{(p) => <Input {...p} name="password" type="password" autoComplete="current-password" />}</Field>
        {errors.form && <p role="alert" className="font-semibold text-danger">{errors.form}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={busy}>Sign in</Button>
      </form>
    </main>
  );
}
function Nav() {
  const may = useMay();
  return <ul className="space-y-0.5">{ITEMS.filter((i) => may(i.may)).map((i) => <li key={i.to}><NavLink to={i.to} end={i.to === '/'} className={({ isActive }) => cn('flex min-h-11 items-center gap-3 rounded-xl px-3', isActive ? 'bg-accent font-semibold text-on-accent' : 'hover:bg-tint')}><i.icon className="size-5" />{i.label}</NavLink></li>)}</ul>;
}
function Shell() {
  const { user, ready, signOut } = useAccount();
  const { siteName } = useSite();
  const { pathname } = useLocation();
  const may = useMay();
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    setMenu(false);
    window.scrollTo(0, 0);
  }, [pathname]);
  if (!ready) return <Loading />;
  if (!user) return <SignIn />;
  const out = <Button variant="ghost" onClick={() => void signOut()}><LogOut />Sign out</Button>;
  if (!user.role) return <main className="wrap max-w-lg py-20"><h1 className="text-4xl">No access</h1><p className="mt-3 mb-5">This account is not a staff account. Ask a Super Admin to give it a role.</p>{out}</main>;
  const item = ITEMS.find((i) => (i.to === '/' ? pathname === '/' : pathname.startsWith(i.to)));
  const first = ITEMS.find((i) => may(i.may));
  return (
    <div className="lg:grid lg:grid-cols-[15.5rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-4 overflow-y-auto border-e border-line p-4 lg:flex"><a href="/" className="flex items-center gap-2 px-2 font-display text-2xl"><img src="/icon.svg" alt="" width={32} height={32} />{siteName}</a><nav aria-label="Admin" className="flex-1"><Nav /></nav><div className="border-t border-line pt-3"><p className="truncate px-3 text-muted">{user.name}</p>{out}</div></aside>
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-line bg-bg p-2 lg:hidden"><Dialog open={menu} onOpenChange={setMenu}><DialogTrigger asChild><Button variant="ghost" size="icon" aria-label="Menu"><Menu /></Button></DialogTrigger><DialogContent title="Admin" side="end"><nav aria-label="Admin"><Nav /></nav><div className="mt-4">{out}</div></DialogContent></Dialog><span className="font-semibold">{item?.label ?? 'Admin'}</span></header>
      <main id="main" className="min-w-0 p-4 pb-16 sm:p-7">{item && may(item.may) ? <Suspense fallback={<Loading />}><Outlet /></Suspense> : pathname === '/' && first ? <><h1 className="mb-4 text-4xl">Hello, {user.name}</h1><p className="mb-4 text-muted">Choose where to start.</p><div className="max-w-xs"><Nav /></div></> : <p>This page does not exist, or your role does not include it.</p>}</main>
    </div>
  );
}
function Problem() {
  const error = useRouteError();
  const away = partMissing(error);
  useReloadWhenBack(away);
  return (
    <div role="alert" className="wrap max-w-lg py-20">
      <h1 className="text-4xl">{away ? 'Opening the page again' : 'Something went wrong'}</h1>
      <p className="mt-3 mb-5">{away ? 'The site was updated, or the connection was lost. This page opens by itself in a moment.' : 'Please try again. Everything you saved is still there.'}</p>
      <Button onClick={() => window.location.reload()}>Try again</Button>
    </div>
  );
}
export function AdminApp() {
  const [site, setSite] = useState<SiteInfo | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    document.title = 'Admin';
    api<SiteInfo>('/site').then(setSite, () => setFailed(true));
  }, []);
  const router = useMemo(() => createBrowserRouter([{ element: <Shell />, errorElement: <Problem />, children: [{ errorElement: <Problem />, children: [...ITEMS.map((i): RouteObject => ({ path: i.to, element: <i.page /> })), { path: '/festivals/new', element: <FestivalEdit key="new" /> }, { path: '/festivals/:id', element: <FestivalEdit /> }, { path: '*', element: null }] }] }], { basename: '/admin' }), []);
  if (failed) return <p className="p-8">The server did not answer. Reload the page to try again.</p>;
  if (!site) return <Loading />;
  return <LocaleProvider value={{ lang: 'en', site }}><AccountProvider><RouterProvider router={router} /><Toaster position="top-center" /></AccountProvider></LocaleProvider>;
}

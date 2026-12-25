import { withLang, splitLang } from '@sendwish/shared';
import { Globe, Heart, Menu, Moon, Search, Sun, SunMoon, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { useAccount } from '@/lib/account';
import { useLocale, useT } from '@/lib/i18n';
import { getTheme, setLanguage, setTheme, type Theme } from '@/lib/prefs';
import { cn } from '@/lib/utils';
import { SearchBox } from './search-box';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogTrigger } from './ui/dialog';

export const Logo = () => {
  const { site } = useLocale();
  const t = useT();
  return (
    <Link to="/" className="flex items-center gap-2.5 text-[1.65rem] leading-none" style={{ fontFamily: "'Rozha One', serif" }} aria-label={`${site.siteName}, ${t('nav.home')}`}>
      <img src="/icon.svg" alt="" width={36} height={36} />
      {site.siteName}
    </Link>
  );
};
function useNav() {
  const t = useT();
  return [['/', t('nav.home')], ['/festivals', t('nav.festivals')], ['/festival-calendar', t('nav.calendar')], ['/wishes', t('nav.wishes')], ['/greeting-templates', t('nav.templates')], ['/about-festivals', t('nav.about')]] as const;
}
export function LanguageSelect({ className, small }: { className?: string; small?: boolean }) {
  const t = useT();
  const { lang, site } = useLocale();
  const { pathname, search } = useLocation();
  return (
    <label className={cn('relative flex min-h-11 items-center rounded-full border border-line px-3 hover:border-accent focus-within:border-accent', small && 'size-11 justify-center border-transparent px-0 hover:bg-tint focus-within:outline-3 focus-within:outline-accent', className)}>
      <Globe className="size-4.5" aria-hidden />
      <span className="sr-only">{t('nav.language')}</span>
      {/* A full page load, so the server renders the new language, its fonts and its direction. */}
      <select value={lang} onChange={(e) => {
        setLanguage(e.target.value);
        window.location.assign(withLang(splitLang(pathname).path, e.target.value) + search);
      }} className={cn('min-h-11 max-w-32 bg-transparent px-1.5 outline-none xl:max-w-24 2xl:max-w-32 [&>option]:bg-surface', small && 'absolute inset-0 size-full max-w-none cursor-pointer opacity-0')}>
        {site.languages.map((l) => <option key={l.code} value={l.code} lang={l.code}>{l.nativeName}</option>)}
      </select>
    </label>
  );
}
function ThemeButton() {
  const t = useT();
  const [theme, set] = useState<Theme>('system');
  useEffect(() => set(getTheme()), []);
  const next = theme === 'system' ? 'dark' : theme === 'dark' ? 'light' : 'system';
  const Icon = theme === 'system' ? SunMoon : theme === 'dark' ? Moon : Sun;
  return <Button variant="ghost" size="icon" onClick={() => { setTheme(next); set(next); }} aria-label={t('Switch between light and dark')}><Icon /></Button>;
}

export function Header() {
  const t = useT();
  const nav = useNav();
  const { lang } = useLocale();
  // These scripts need wider words, so the bar keeps the four main links; the rest are in the footer.
  const bar = ['ta', 'te', 'kn', 'ml'].includes(lang) ? nav.slice(1, 5) : nav;
  const { user } = useAccount();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  useEffect(() => {
    setMenu(false);
    setSearch(false);
  }, [pathname]);
  const account = user ? { to: '/account', label: user.name } : { to: '/signin', label: t('Sign in') };
  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur-sm">
      <a href="#main" className="absolute -top-20 start-4 z-50 rounded-full bg-accent px-5 py-2 text-on-accent focus:top-3">{t('nav.skip')}</a>
      <div className="wrap flex min-h-17 !max-w-[92rem] items-center gap-2">
        <Logo />
        <nav aria-label={t('Main')} className="ms-3 hidden min-w-0 flex-1 xl:block">
          <ul className="flex 2xl:gap-1">
            {bar.map(([to, label]) => <li key={to}><NavLink to={to} end={to === '/'} className={({ isActive }) => cn('block rounded-full px-2 py-2 text-[1rem] 2xl:px-3 2xl:text-[1.06rem] whitespace-nowrap transition-colors hover:bg-tint hover:text-accent', isActive && 'font-semibold text-accent')}>{label}</NavLink></li>)}
          </ul>
        </nav>
        <div className="ms-auto flex items-center gap-0.5 sm:gap-1">
          <Dialog open={search} onOpenChange={setSearch}>
            <DialogTrigger asChild><Button variant="ghost" size="icon" aria-label={t('nav.search')}><Search /></Button></DialogTrigger>
            <DialogContent title={t('nav.search')} className="overflow-visible"><SearchBox autoFocus onDone={() => setSearch(false)} /></DialogContent>
          </Dialog>
          <span className="hidden sm:contents">
            <Button asChild variant="ghost" size="icon"><Link to="/saved" aria-label={t('nav.saved')}><Heart /></Link></Button>
            <ThemeButton />
            <Button asChild variant="ghost" size="icon"><Link to={account.to} aria-label={account.label}><UserRound /></Link></Button>
          </span>
          <LanguageSelect small className="lg:hidden" />
          <LanguageSelect className="hidden lg:flex" />
          <Button asChild className="ms-1 hidden md:inline-flex"><Link to="/create">{t('nav.create')}</Link></Button>
          <Dialog open={menu} onOpenChange={setMenu}>
            <DialogTrigger asChild><Button variant="ghost" size="icon" className="xl:hidden" aria-label={t('nav.menu')}><Menu /></Button></DialogTrigger>
            <DialogContent title={t('nav.menu')} side="end">
              <nav aria-label={t('Menu')} className="flex flex-1 flex-col">
                <ul className="-mx-2">
                  {[...nav, ['/saved', t('nav.saved')], [account.to, account.label], ...(user?.role ? [['/admin', t('Admin')]] : [])].map(([to, label]) => (
                    <li key={to}>{to === '/admin' ? <a href="/admin" className="block rounded-xl px-3 py-3 text-lg hover:bg-tint">{label}</a> : <NavLink end to={to!} className={({ isActive }) => cn('block rounded-xl px-3 py-3 text-lg hover:bg-tint', isActive && 'font-semibold text-accent')}>{label}</NavLink>}</li>
                  ))}
                </ul>
                <div className="mt-5 flex items-center gap-2"><LanguageSelect className="flex-1" /><span className="sm:hidden"><ThemeButton /></span></div>
                <Button asChild size="lg" className="mt-4"><Link to="/create">{t('nav.create')}</Link></Button>
              </nav>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </header>
  );
}

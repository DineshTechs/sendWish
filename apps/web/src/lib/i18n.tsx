import type { SiteInfo } from '@sendwish/shared';
import { languageInfo, withLang } from '@sendwish/shared';
import type { UiKey } from '@sendwish/content/ui';
import { LOCALE_DATA } from './locale-data';
import { createContext, use, type ReactNode } from 'react';

interface Locale { lang: string; site: SiteInfo }
const Context = createContext<Locale | null>(null);
export const LocaleProvider = ({ value, children }: { value: Locale; children: ReactNode }) => <Context value={value}>{children}</Context>;

export function useLocale() {
  const c = use(Context);
  if (!c) throw new Error('LocaleProvider is missing');
  return c;
}
export const useSite = () => useLocale().site;

/** Short names such as "nav.home", or the English phrase itself. A phrase without a translation shows in English. */
export type Translate = (key: UiKey | (string & {}), vars?: Record<string, string | number>) => string;
export const translator = (strings: Record<string, string>): Translate => (key, vars = {}) => (Object.hasOwn(strings, key) ? strings[key]! : key).replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? ''));
export function useT(): Translate {
  const { site } = useLocale();
  return translator(site.strings);
}
/** A phrase with one link in it, written as "Text <a>link</a> text". */
export function Rich({ text, link }: { text: string; link: (label: string) => ReactNode }) {
  const [before = '', label = '', after = ''] = text.split(/<\/?a>/);
  return <>{before}{link(label)}{after}</>;
}
export function regionName(code: string, lang: string, fallback: string) {
  if (lang === 'en') return fallback;
  const own = LOCALE_DATA[lang]?.regions;
  if (own) return own[code] ?? fallback;
  return new Intl.DisplayNames([lang, 'en'], { type: 'region' }).of(code) ?? fallback;
}
export const useAddress = () => {
  const { site, lang } = useLocale();
  return (path: string) => site.url + withLang(path, lang);
};

type DateStyle = 'long' | 'medium' | 'short' | 'month' | 'weekday' | 'day' | 'full';
const STYLES: Record<DateStyle, Intl.DateTimeFormatOptions> = {
  full: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, long: { day: 'numeric', month: 'long', year: 'numeric' }, medium: { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' },
  short: { day: 'numeric', month: 'short' }, month: { month: 'long', year: 'numeric' }, weekday: { weekday: 'long' }, day: { weekday: 'short' },
};
export function formatDate(iso: string, style: DateStyle = 'long', lang = 'en') {
  const date = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  const own = LOCALE_DATA[lang];
  if (!own) return new Intl.DateTimeFormat('en-IN', { ...STYLES[style], timeZone: 'UTC' }).format(date);
  // The site's own words, so the server and every browser write the same date.
  const short = style === 'medium' || style === 'short' || style === 'day' ? 1 : 0;
  const words: Record<string, string | number> = { day: date.getUTCDate(), year: date.getUTCFullYear(), month: own.months[short]![date.getUTCMonth()]!, weekday: own.days[short]![date.getUTCDay()]! };
  return (own.patterns[style] ?? '{weekday}').replace(/\{(\w+)\}/g, (_, k: string) => String(words[k]));
}
/** The server and the browser can carry slightly different language data, so a difference here is harmless. */
export function DateText({ date, end, style, className }: { date: string; end?: string; style?: DateStyle; className?: string }) {
  const { lang } = useLocale();
  return <time dateTime={date} className={className} suppressHydrationWarning>{formatDate(date, style, lang)}{end && end !== date ? ` – ${formatDate(end, style, lang)}` : ''}</time>;
}
export function useRelative() {
  const t = useT();
  return (days: number) => (days === 0 ? t('common.today') : days === 1 ? t('common.tomorrow') : t('common.inDays', { n: days }));
}
export const fontOf = (lang: string) => `'${languageInfo(lang).font}'`;

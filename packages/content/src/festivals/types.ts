import type { DateRule } from '@sendwish/calendar';

export type SectionKey = 'HISTORY' | 'ORIGIN' | 'WHY' | 'SIGNIFICANCE' | 'TRADITIONS' | 'CELEBRATION' | 'FOOD' | 'SYMBOLS' | 'REGIONAL';

export interface FestivalSeed {
  slug: string;
  name: string;
  alt?: string[];
  kind?: 'FESTIVAL' | 'OBSERVANCE' | 'NATIONAL_DAY' | 'PERSONAL';
  category: string;
  also?: string[];
  tradition?: string;
  /** ISO country codes; empty means worldwide. */
  countries?: string[];
  greeting: string;
  summary: string;
  description?: string;
  calendar?: 'GREGORIAN' | 'HINDU_LUNAR' | 'HINDU_SOLAR' | 'HIJRI' | 'CHINESE' | 'HEBREW' | 'PERSIAN' | 'CHRISTIAN' | 'TIBETAN' | 'NONE';
  rule?: DateRule;
  method?: string;
  days?: number;
  scene: string;
  palette: string;
  wishesPath?: string;
  importance: number;
  major?: boolean;
  sections: Partial<Record<SectionKey, string>>;
  regions?: { country: string; state?: string; name?: string; note?: string; offset?: number }[];
  /** Published dates for calendars the engine cannot calculate. */
  dates?: { date: string; source: string; url?: string }[];
  sources: [title: string, publisher: string, url: string][];
}

export const tithi = (month: number, paksha: 'shukla' | 'krishna', n: number, at: 'sunrise' | 'midday' | 'afternoon' | 'dusk' | 'midnight' | 'moonrise' | 'holika', offset = 0): DateRule => ({ type: 'tithi', month, paksha, tithi: n, at, offset });
export const fixed = (month: number, day: number, since?: number): DateRule => ({ type: 'fixed', month, day, ...(since ? { since } : {}) });
export const wiki = (page: string, title = page.replaceAll('_', ' ')): [string, string, string] => [title, 'Wikipedia', `https://en.wikipedia.org/wiki/${page}`];
export const un = (path: string, title: string): [string, string, string] => [title, 'United Nations', `https://www.un.org/en/observances/${path}`];

import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { CATEGORIES, DETAILS, EVERYDAY_SLUGS, FESTIVAL_TEXTS, FESTIVALS, FULL_LANGUAGES, LOCAL_WISHES, regionText, normaliseWish, TEMPLATE_STYLES, WISH_CATEGORIES, WISHES } from '@sendwish/content';
import { UI } from '@sendwish/content/ui';
import { describe, expect, it } from 'vitest';
import { languageFor } from '../src/web';
import { STATES } from '../../web/src/lib/places';

const LANGS = ['hi', 'bn', 'pa', 'gu', 'mr', 'ta', 'te', 'kn', 'ml', 'or', 'ur'];
const ask = (accept?: string, cookie?: string, referer?: string) =>
  languageFor({ get: (h: string) => ({ 'accept-language': accept, referer })[h.toLowerCase()], cookies: { sw_lang: cookie } } as never, ['en', ...LANGS]);

describe('language choice', () => {
  it('follows the browser', () => {
    expect(ask('hi-IN,hi;q=0.9,en;q=0.8')).toBe('hi');
    expect(ask('fr-FR,ta;q=0.5,en;q=0.3')).toBe('ta');
    expect(ask('en-IN,en;q=0.9,hi;q=0.8')).toBe('en');
    expect(ask('bn;q=0,ur;q=0.1')).toBe('ur');
    expect(ask('fr')).toBe('en');
    expect(ask()).toBe('en');
  });
  it('keeps what the visitor chose', () => {
    expect(ask('hi-IN', 'en')).toBe('en');
    expect(ask('en', 'gu')).toBe('gu');
    expect(ask('hi', 'xx')).toBe('hi');
  });
  it('leaves a visitor from a search result on that page', () => {
    expect(ask('hi-IN', undefined, 'https://www.google.co.in/')).toBe('en');
    expect(ask('hi-IN', undefined, 'https://google.example.com/')).not.toBe(undefined);
  });
});

describe('translations', () => {
  const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => { const p = path.join(dir, f); return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(p) && !/admin/.test(p) ? [p] : []; });
  const source = files(path.resolve(import.meta.dirname, '../../web/src')).map((f) => readFileSync(f, 'utf8')).join('\n');
  const used = [...new Set([...source.matchAll(/\bt\(\s*(?:'((?:[^'\\]|\\.)+)'|"([^"]+)")/g)].map((m) => (m[1] ?? m[2]!).replaceAll("\\'", "'")))];
  it.each(LANGS)('has every phrase of the site in %s', (lang) => {
    expect(used.length).toBeGreaterThan(300);
    const lists = [...CATEGORIES.flatMap((c) => [c.name, c.description]), ...WISH_CATEGORIES.map((c) => c.name), ...TEMPLATE_STYLES.map((c) => c.name), ...STATES.map(([, name]) => name)];
    expect([...used, ...lists].filter((k) => !UI[lang]?.[k])).toEqual([]);
  });
  it.each(LANGS)('has the main festivals and enough messages in %s', (lang) => {
    for (const f of FESTIVALS.filter((x) => x.major || x.slug === 'valentines-day')) {
      expect(FESTIVAL_TEXTS[f.slug]?.[lang]?.summary, f.slug).toBeTruthy();
      expect([...WISHES, ...LOCAL_WISHES].filter((w) => w.festival === f.slug && w.lang === lang).length, f.slug).toBeGreaterThanOrEqual(4);
    }
  });
  it.each(FULL_LANGUAGES)('has the whole page of every festival in %s', (lang) => {
    const missing = FESTIVALS.flatMap((f) => {
      const t = FESTIVAL_TEXTS[f.slug]?.[lang];
      const need: [string, unknown, unknown][] = [['name', f.name, t?.name], ['greeting', f.greeting, t?.greeting], ['summary', f.summary, t?.summary], ['description', f.description, t?.description], ['dateMethod', f.method, t?.dateMethod],
        ...Object.entries(f.sections).map(([k, v]): [string, unknown, unknown] => [k, v, t?.sections?.[k as 'HISTORY']]), ...(f.regions ?? []).flatMap((r) => [r.name, r.note]).map((x): [string, unknown, unknown] => ['region', x, x && regionText(x, lang) !== x])];
      return need.filter(([, en, own]) => Boolean(en) !== Boolean(own)).map(([k]) => `${f.slug}: ${k}`);
    });
    expect(missing).toEqual([]);
    expect(Object.keys(DETAILS).filter((slug) => !FESTIVALS.some((f) => f.slug === slug))).toEqual([]);
  });
  // The years and other numbers of a translation are those of the English text.
  it.each(FULL_LANGUAGES)('keeps the years in %s', (lang) => {
    const years = (s = '') => [...new Set(s.match(/\d{4}/g))].sort().join();
    expect(FESTIVALS.flatMap((f) => Object.entries({ ...f.sections, description: f.description, method: f.method }).flatMap(([k, en]) => {
      const t = FESTIVAL_TEXTS[f.slug]?.[lang];
      const own = k === 'method' ? t?.dateMethod : k === 'description' ? t?.description : t?.sections?.[k as 'HISTORY'];
      return years(en) === years(own) ? [] : [`${f.slug} ${k}: ${years(en)} / ${years(own)}`];
    }))).toEqual([]);
  });
  it('has a page of messages for every occasion', () => {
    const count = (slug: string) => WISHES.filter((w) => w.festival === slug && w.lang === 'en').length;
    expect(FESTIVALS.filter((f) => count(f.slug) < 4).map((f) => f.slug)).toEqual([]);
    const texts = [...WISHES, ...LOCAL_WISHES].map((w) => normaliseWish(w.text));
    expect(new Set(texts).size).toBe(texts.length);
    expect([...WISHES, ...LOCAL_WISHES].filter((w) => w.categories.length === 0)).toEqual([]);
  });
});

describe('messages for any day', () => {
  it.each(['en', ...LANGS])('are complete in %s', (lang) => {
    const all = [...WISHES, ...LOCAL_WISHES].filter((w) => w.lang === lang);
    for (const slug of EVERYDAY_SLUGS) {
      expect(all.filter((w) => w.festival === slug).length, slug).toBeGreaterThanOrEqual(4);
      if (lang !== 'en') expect(FESTIVAL_TEXTS[slug]?.[lang]?.summary, slug).toBeTruthy();
    }
    // No message appears twice, and none carries the marks of the file format.
    const texts = all.filter((w) => EVERYDAY_SLUGS.includes(w.festival)).map((w) => normaliseWish(w.text));
    expect(new Set(texts).size).toBe(texts.length);
    expect(all.filter((w) => /^(D |#)|\|/.test(w.text))).toEqual([]);
  });
  it('sort into short, heartfelt, friendly and formal ones', () => {
    const sorry = LOCAL_WISHES.filter((w) => w.festival === 'sorry' && w.lang === 'ta').map((w) => w.categories[0]);
    expect(sorry).toEqual(['short', 'family', 'friends', 'formal']);
    expect(LOCAL_WISHES.filter((w) => w.festival === 'good-night' && w.lang === 'hi').map((w) => w.categories[0])).toEqual(['short', 'family', 'friends', 'formal']);
  });
});

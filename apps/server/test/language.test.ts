import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { CATEGORIES, FESTIVAL_TEXTS, FESTIVALS, LOCAL_WISHES, normaliseWish, TEMPLATE_STYLES, WISH_CATEGORIES, WISHES } from '@sendwish/content';
import { UI } from '@sendwish/content/ui';
import { describe, expect, it } from 'vitest';
import { languageFor } from '../src/web';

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
    const lists = [...CATEGORIES.flatMap((c) => [c.name, c.description]), ...WISH_CATEGORIES.map((c) => c.name), ...TEMPLATE_STYLES.map((c) => c.name)];
    expect([...used, ...lists].filter((k) => !UI[lang]?.[k])).toEqual([]);
  });
  it.each(LANGS)('has the main festivals and enough messages in %s', (lang) => {
    for (const f of FESTIVALS.filter((x) => x.major || x.slug === 'valentines-day')) {
      expect(FESTIVAL_TEXTS[f.slug]?.[lang]?.summary, f.slug).toBeTruthy();
      expect([...WISHES, ...LOCAL_WISHES].filter((w) => w.festival === f.slug && w.lang === lang).length, f.slug).toBeGreaterThanOrEqual(4);
    }
  });
  it('has a page of messages for every occasion', () => {
    const count = (slug: string) => WISHES.filter((w) => w.festival === slug && w.lang === 'en').length;
    expect(FESTIVALS.filter((f) => count(f.slug) < 4).map((f) => f.slug)).toEqual([]);
    const texts = [...WISHES, ...LOCAL_WISHES].map((w) => normaliseWish(w.text));
    expect(new Set(texts).size).toBe(texts.length);
    expect([...WISHES, ...LOCAL_WISHES].filter((w) => w.categories.length === 0)).toEqual([]);
  });
});

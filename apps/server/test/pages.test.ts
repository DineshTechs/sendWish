import { brotliDecompressSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { clearCache } from '../src/lib/cache';
import { cookiesFor, lookOf, pageKey, readyPage } from '../src/lib/pages';

const plain = { theme: '', place: '' };
const text = (b: Buffer | null) => b && brotliDecompressSync(b).toString();

describe('ready copies of pages', () => {
  it('keeps only public pages', () => {
    for (const url of ['/', '/hi', '/festivals', '/hi/festivals/diwali', '/festival-calendar/2027/october', '/wishes/diwali-wishes', '/memes', '/create', '/articles/how-to-write-a-wish']) expect(pageKey(url, plain), url).toBeTruthy();
    for (const url of ['/g/abc', '/hi/g/abc', '/manage/abc', '/account', '/signin', '/saved', '/search', '/admin', '/admin/festivals', '/create?token=x', '/wishes?page=2', '/hi/account', '//festivals']) expect(pageKey(url, plain), url).toBeNull();
  });
  it('separates colours and places, and ignores every other cookie', () => {
    const look = lookOf({ sw_theme: 'dark', sw_prefs: 'US||America/New_York', sw_session: 'secret' });
    expect(cookiesFor(look)).toBe('sw_theme=dark; sw_prefs=US%7C%7CAmerica%2FNew_York');
    expect(pageKey('/', look)).not.toBe(pageKey('/', plain));
    expect(lookOf({ sw_theme: 'x; sw_prefs=1', sw_prefs: 'US|<b>|x' })).toEqual(plain);
  });
  it('makes a page once for visitors who come together, and again after an editor changed something', async () => {
    let n = 0;
    const make = async () => `page ${++n}`;
    const all = await Promise.all(Array.from({ length: 20 }, () => readyPage('a', make)));
    expect(new Set(all.map(text))).toEqual(new Set(['page 1']));
    clearCache();
    expect(text(await readyPage('a', make))).toBe('page 2');
  });
  it('does not share a page that was begun before the change', async () => {
    let finish = (_: string) => {};
    const old = readyPage('b', () => new Promise<string>((r) => (finish = r)));
    clearCache();
    expect(text(await readyPage('b', async () => 'new'))).toBe('new');
    finish('old');
    await old;
    expect(text(await readyPage('b', async () => 'newer'))).toBe('new');
  });
  it('does not keep errors', async () => {
    expect(await readyPage('c', async () => null)).toBeNull();
    await expect(readyPage('c', async () => { throw new Error('no'); })).rejects.toThrow('no');
    expect(text(await readyPage('c', async () => 'good'))).toBe('good');
  });
});

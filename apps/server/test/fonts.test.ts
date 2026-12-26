import { FONTS, LANGUAGES } from '@sendwish/shared';
import { translate } from '@sendwish/content';
import { describe, expect, it } from 'vitest';
import { drawText, style, widthOf } from '../src/lib/fonts';

describe('text in pictures', () => {
  it.each(LANGUAGES.map((l) => [l.code, l.font] as const))('draws every letter of %s', async (code, family) => {
    const s = await style(family, 'Mukta');
    const text = `${translate(code, 'home.title')} ${translate(code, 'share.invite')} ${translate(code, 'greeting.from')} UtsavWish 123`;
    const missing = [...text].filter((c) => !/[\s\u200c\u200d]/.test(c) && !s.faces.some((f) => f.letters.has(c.codePointAt(0)!)));
    expect(missing).toEqual([]);
    expect(widthOf(text, s)).toBeGreaterThan(5);
    expect(drawText(text, s, { x: 0, y: 0, size: 20, fill: '#000' })).toContain('<path');
  });
  it('gives Hindi vowel signs a width of their own', async () => {
    const s = await style('Rozha One', 'Mukta');
    expect(widthOf('दीपावली', s)).toBeGreaterThan(widthOf('दपवल', s) * 1.25);
  });
  it('loads every typeface offered in the creator', async () => {
    for (const f of FONTS) expect(widthOf('Happy', await style(f.family, 'Mukta'))).toBeGreaterThan(1);
  });
});

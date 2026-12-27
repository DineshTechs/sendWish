import type { WishItem } from '@sendwish/shared';
import { describe, expect, it } from 'vitest';
import { newDraft, withFestival, withTemplate } from '../../web/src/greeting/creator-state';
import { loadPool, nextMessage, suitable, withMessage } from '../../web/src/greeting/ready-message';

const wish = (id: string, ...kinds: string[]) => ({ id, text: `text ${id}`, categories: kinds.map((slug) => ({ slug })) }) as unknown as WishItem;
const page = (items: WishItem[]) => ({ items, total: items.length, page: 1, pages: 1 });
const card = withFestival(newDraft('hi'), { slug: 'pongal', scene: 'pongal', palette: 'marigold', greeting: 'Pongal' });

describe('the message already on a new card', () => {
  it('is never a joke or a love note when there is a plain one', () => {
    expect(suitable([wish('a', 'sarcastic', 'friends'), wish('b', 'romantic'), wish('c', 'short')]).map((w) => w.id)).toEqual(['c']);
    expect(suitable([wish('a', 'funny'), wish('b', 'romantic')]).map((w) => w.id)).toEqual(['b']);
  });
  it('is a general wish in the language of the card when only English ones exist', async () => {
    const pool = await loadPool(async (q) => page(q.wishLang === 'en' ? [wish('a', 'short'), wish('b')] : []), 'pongal', 'hi');
    const d = withMessage(card, pool, 'general');
    expect(d).toMatchObject({ message: 'general', wishId: null });
    const next = { ...d, ...nextMessage(d, pool) };
    expect(next.wishId).toBe('a');
    expect(withMessage(next, pool, 'general')).toBe(next);
  });
  it('leaves words of the visitor and of a meme alone', async () => {
    const pool = await loadPool(async () => page([wish('a')]), 'pongal', 'hi');
    const own = { ...card, message: 'mine', autoMessage: false };
    expect(withMessage(own, pool, null)).toBe(own);
    const meme = withTemplate({ ...card, message: 'text a', wishId: 'a' }, { slug: 'm', design: card.design, backgroundUrl: null, caption: { title: 'top', message: 'bottom' }, festival: { slug: 'pongal', name: 'Pongal', greeting: 'Pongal' } } as never);
    expect(meme).toMatchObject({ title: 'top', message: 'bottom' });
    expect(withMessage(meme, pool, null)).toBe(meme);
    expect(withTemplate(own, { slug: 'm', design: card.design, backgroundUrl: null, caption: { title: 'top', message: 'bottom' }, festival: null } as never).message).toBe('mine');
  });
});

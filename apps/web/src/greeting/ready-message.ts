import type { Paged, WishItem } from '@sendwish/shared';
import { isCaption, type Draft } from './creator-state';

/** Messages that can stand on a card before the visitor chose any words. `own` is false when only English ones exist. */
export interface Pool { lang: string; own: boolean; items: { id: string; text: string }[] }
type Get = (query: Record<string, string>) => Promise<Paged<WishItem>>;

/** For one kind of reader or one kind of humour. Fine when picked by hand, wrong as a first suggestion. */
const SPECIAL = new Set(['funny', 'sarcastic', 'romantic', 'business', 'corporate', 'professional', 'customers', 'colleagues', 'teachers', 'parents', 'children', 'caption', 'quotes']);
const JOKES = new Set(['funny', 'sarcastic']);
const without = (items: WishItem[], kinds: Set<string>) => items.filter((w) => !w.categories.some((c) => kinds.has(c.slug)));
export function suitable(items: WishItem[]) {
  return [without(items, SPECIAL), without(items, JOKES), items].find((x) => x.length) ?? [];
}
export async function loadPool(get: Get, festival: string, lang: string): Promise<Pool> {
  let { items } = await get({ festival, wishLang: lang });
  const own = items.length > 0;
  if (!own && lang !== 'en') ({ items } = await get({ festival, wishLang: 'en' }));
  return { lang, own, items: suitable(items).map(({ id, text }) => ({ id, text })) };
}

/** Puts a message on the card unless the visitor wrote or chose one. `general` is used when there is none in the language of the card. */
export function withMessage(d: Draft, pool: Pool | null, general: string | null): Draft {
  if (!pool || !d.autoMessage || isCaption(d) || pool.lang !== d.lang) return d;
  if (pool.items.some((w) => w.id === d.wishId && w.text === d.message)) return d;
  const next = !pool.own && general ? { message: general, wishId: null } : pool.items[0] ? { message: pool.items[0].text, wishId: pool.items[0].id } : { message: general ?? '', wishId: null };
  return next.message === d.message && next.wishId === d.wishId ? d : { ...d, ...next };
}
/** The one after the message on the card, and the first one again at the end. */
export function nextMessage(d: Draft, pool: Pool): Partial<Draft> {
  const w = pool.items[(pool.items.findIndex((x) => x.id === d.wishId) + 1) % pool.items.length];
  return w ? { message: w.text, wishId: w.id } : {};
}

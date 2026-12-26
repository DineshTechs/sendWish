import { EVERYDAY_WISHES } from './everyday';
import { EXTRA_WISHES } from './extra';
import { FUNNY_WISHES } from '../humour';
import { MAJOR_WISHES } from './major';
import { MORE_WISHES } from './more';
import { WORLD_WISHES } from './world';

export const WISH_CATEGORIES: { slug: string; name: string; kind: 'TYPE' | 'TONE' | 'RELATIONSHIP' }[] = [
  { slug: 'short', name: 'Short wishes', kind: 'TYPE' },
  { slug: 'long', name: 'Long wishes', kind: 'TYPE' },
  { slug: 'emotional', name: 'Emotional wishes', kind: 'TONE' },
  { slug: 'heart', name: 'Heart-touching messages', kind: 'TONE' },
  { slug: 'funny', name: 'Funny wishes', kind: 'TONE' },
  { slug: 'sarcastic', name: 'Sarcastic wishes', kind: 'TONE' },
  { slug: 'professional', name: 'Professional wishes', kind: 'TONE' },
  { slug: 'formal', name: 'Formal wishes', kind: 'TONE' },
  { slug: 'family', name: 'Family wishes', kind: 'RELATIONSHIP' },
  { slug: 'friends', name: 'Friends wishes', kind: 'RELATIONSHIP' },
  { slug: 'romantic', name: 'Romantic wishes', kind: 'RELATIONSHIP' },
  { slug: 'religious', name: 'Religious wishes', kind: 'TONE' },
  { slug: 'traditional', name: 'Traditional wishes', kind: 'TONE' },
  { slug: 'modern', name: 'Modern wishes', kind: 'TONE' },
  { slug: 'inspirational', name: 'Inspirational messages', kind: 'TONE' },
  { slug: 'motivational', name: 'Motivational messages', kind: 'TONE' },
  { slug: 'poetic', name: 'Poetic wishes', kind: 'TONE' },
  { slug: 'shayari', name: 'Shayari', kind: 'TYPE' },
  { slug: 'quotes', name: 'Quotes', kind: 'TYPE' },
  { slug: 'status', name: 'WhatsApp status', kind: 'TYPE' },
  { slug: 'caption', name: 'Social media captions', kind: 'TYPE' },
  { slug: 'sms', name: 'SMS messages', kind: 'TYPE' },
  { slug: 'business', name: 'Business greetings', kind: 'TYPE' },
  { slug: 'corporate', name: 'Corporate greetings', kind: 'TYPE' },
  { slug: 'customers', name: 'For customers', kind: 'RELATIONSHIP' },
  { slug: 'colleagues', name: 'For colleagues', kind: 'RELATIONSHIP' },
  { slug: 'teachers', name: 'For teachers', kind: 'RELATIONSHIP' },
  { slug: 'parents', name: 'For parents', kind: 'RELATIONSHIP' },
  { slug: 'children', name: 'For children', kind: 'RELATIONSHIP' },
];
const known = new Set(WISH_CATEGORIES.map((c) => c.slug));

export interface WishSeed { festival: string; lang: string; text: string; categories: string[] }

/** Comparable form of a message: same words with different punctuation or case count as duplicates. */
export const normaliseWish = (text: string) => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();

const read = (blocks: Record<string, string>): WishSeed[] => Object.entries(blocks).flatMap(([festival, block]) =>
  block.trim().split('\n').map((line) => {
    const bar = line.indexOf('|');
    const [head, text] = [line.slice(0, bar), line.slice(bar + 1).trim()];
    const [, lang = 'en', tags] = /^(?:(\w{2});)?(.*)$/.exec(head)!;
    const categories = [...new Set(tags!.split(' ').map((t) => (t === 'whatsapp' ? 'status' : t)).filter((t) => known.has(t)))];
    return { festival, lang, text, categories };
  }),
);

/** Added after the first installations, so the seed can bring them to those as well. */
export const LATER_WISHES = read(EXTRA_WISHES);
export const WISHES: WishSeed[] = [...read({ ...MAJOR_WISHES, ...MORE_WISHES, ...WORLD_WISHES, ...EVERYDAY_WISHES }), ...LATER_WISHES, ...FUNNY_WISHES];

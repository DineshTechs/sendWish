import type { WishSeed } from '../wishes';
import en from './en';
import hi from './hi';
import others from './others';

const FAMILY = new Set(['raksha-bandhan', 'bhai-dooj', 'karwa-chauth', 'mothers-day', 'fathers-day', 'siblings-day', 'wedding-anniversary']);
/** Sarcastic messages, written for each language on its own. All await a native reader. */
export const FUNNY_WISHES: WishSeed[] = Object.entries({ en, hi, ...others }).flatMap(([lang, file]) => file.trim().split('\n').map((line) => {
  const [festival, text] = line.split('|') as [string, string];
  return { festival, lang, text, categories: ['sarcastic', 'funny', FAMILY.has(festival) ? 'family' : 'friends'] };
}));

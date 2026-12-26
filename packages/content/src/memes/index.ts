import bn from './bn';
import en from './en';
import gu from './gu';
import hi from './hi';
import kn from './kn';
import ml from './ml';
import mr from './mr';
import or from './or';
import pa from './pa';
import ta from './ta';
import te from './te';
import ur from './ur';

/** The jokes of the meme cards: which character tells each one and on which occasions. Never about faith, and never on solemn days. */
const joke = (id: string, scene: string, palette: string, occasions: string) => ({ id, scene, palette, occasions: occasions.split(' ') });
export const MEMES = [
  joke('diet', 'sweet', 'sky', 'diwali holi raksha-bandhan bhai-dooj eid-ul-fitr christmas'),
  joke('auntie', 'auntie', 'rani', 'diwali new-year engagement'),
  joke('forwards', 'phone', 'crimson', 'diwali new-year holi good-morning eid-ul-fitr christmas'),
  joke('cleaning', 'cat', 'marigold', 'diwali pongal ugadi'),
  joke('wallet', 'wallet', 'emerald', 'dhanteras diwali valentines-day christmas'),
  joke('office', 'laptop', 'slate', 'holi christmas independence-day-india friendship-day'),
  joke('resolution', 'sloth', 'lilac', 'new-year new-years-eve'),
  joke('gift', 'dog', 'pumpkin', 'raksha-bandhan'),
  joke('classic', 'dog', 'peacock', 'birthday'),
  joke('cake', 'cat', 'rani', 'birthday'),
  joke('morning', 'chai', 'harvest', 'good-morning'),
  joke('night', 'sloth', 'midnight', 'good-night'),
  joke('sorry', 'pigeon', 'peacock', 'sorry'),
  joke('thanks', 'dog', 'emerald', 'thank-you'),
  joke('friends', 'pigeon', 'rani', 'friendship-day international-friendship-day'),
  joke('single', 'cat', 'crimson', 'valentines-day singles-day'),
  joke('wedding', 'auntie', 'marigold', 'marriage engagement'),
  joke('labour', 'sloth', 'peacock', 'labour-day'),
  joke('colours', 'dog', 'gulal', 'holi'),
  joke('fan', 'chai', 'rose', 'wedding-anniversary'),
  joke('retired', 'sloth', 'leaf', 'retirement'),
  joke('degree', 'auntie', 'peacock', 'graduation'),
  joke('baby', 'laptop', 'sky', 'baby-birth'),
  joke('leaving', 'pigeon', 'slate', 'farewell'),
  joke('believed', 'cat', 'peacock', 'congratulations'),
  joke('missing', 'phone', 'lilac', 'miss-you'),
  joke('kite', 'pigeon', 'sky', 'makar-sankranti'),
  joke('mother', 'chai', 'rani', 'mothers-day'),
];

type Caption = { title: string; message: string };
/** Above the picture and below it, by joke and language. Written for each language on its own; all await a native reader. */
export const MEME_CAPTIONS: Record<string, Record<string, Caption>> = {};
for (const [lang, file] of Object.entries({ en, hi, bn, pa, gu, mr, ta, te, kn, ml, or, ur })) {
  for (const row of file.trim().split('\n')) {
    const [id, title, message] = row.split('|') as [string, string, string];
    (MEME_CAPTIONS[id] ??= {})[lang] = { title, message };
  }
}
export const memeCaption = (template: string, lang: string): Caption | null => {
  const texts = MEME_CAPTIONS[/-meme-([a-z]+)$/.exec(template)?.[1] ?? ''];
  return texts?.[lang] ?? texts?.en ?? null;
};

import { DETAILS, type FestivalDetails } from '../details';
import { EVERYDAY } from '../everyday';
import { FESTIVAL_NAMES } from '../names';
import type { WishSeed } from '../wishes';
import bn from './bn';
import gu from './gu';
import hi from './hi';
import hiNames from './hi-names';
import kn from './kn';
import ml from './ml';
import mr from './mr';
import or from './or';
import pa from './pa';
import ta from './ta';
import te from './te';
import ur from './ur';

/**
 * Names, greetings, short descriptions and messages by language. In each file a line that starts with "#"
 * holds "slug|name|greeting|summary", and the lines below it are messages. All await review by a native speaker.
 */
const FILES: Record<string, string> = { hi, bn, pa, gu, mr, ta, te, kn, ml, or, ur };
const ROMANTIC = new Set(['valentines-day', 'rose-day', 'propose-day', 'chocolate-day', 'teddy-day', 'promise-day', 'hug-day', 'kiss-day', 'i-love-you']);
/** The messages of an occasion always come in this order. */
const KINDS = [['short'], ['family', 'heart'], ['friends'], ['formal']];
const LOVE = [['romantic', 'short'], ['romantic', 'heart'], ['romantic', 'poetic'], ['romantic', 'emotional']];

export interface FestivalText extends Partial<FestivalDetails> { name: string; greeting: string }
export const FESTIVAL_TEXTS: Record<string, Record<string, FestivalText>> = {};
for (const [slug, langs] of Object.entries(FESTIVAL_NAMES)) for (const [lang, [name, greeting]] of Object.entries(langs)) (FESTIVAL_TEXTS[slug] ??= {})[lang] = { name, greeting };
for (const line of hiNames.trim().split('\n')) {
  const [slug, name, greeting] = line.split('|') as [string, string, string];
  (FESTIVAL_TEXTS[slug] ??= {}).hi = { name, greeting };
}

export const LOCAL_WISHES: WishSeed[] = [...Object.entries(FILES), ...Object.entries(EVERYDAY)].flatMap(([lang, file]) => {
  let slug = '';
  let n = 0;
  return file.trim().split('\n').flatMap((line) => {
    if (line.startsWith('# ')) {
      const [s, name, greeting, summary] = line.slice(2).split('|') as [string, string?, string?, string?];
      [slug, n] = [s, 0];
      // A line with only the slug adds messages; the names are in another file.
      if (name) (FESTIVAL_TEXTS[s] ??= {})[lang] = { name, greeting: greeting!, summary };
      return [];
    }
    if (line.startsWith('D ')) {
      FESTIVAL_TEXTS[slug]![lang]!.description = line.slice(2).trim();
      return [];
    }
    const block = `\n${file}`.split(new RegExp(`\n# ${slug}(?=[|\n])`))[1]!.split('\n# ')[0]!.trimEnd().split('\n').filter((l, i) => i > 0 && !l.startsWith('D ')).length;
    const kinds = ROMANTIC.has(slug) ? LOVE : KINDS;
    // Languages with older messages add only a few here; those are general family messages.
    const categories = ROMANTIC.has(slug) || block === 4 ? kinds[n++ % 4]! : ['family', 'heart'];
    return [{ festival: slug, lang, text: line.trim(), categories }];
  });
});

// The full pages. A name, greeting or summary from the files above stays.
for (const [slug, langs] of Object.entries(DETAILS)) for (const [lang, d] of Object.entries(langs)) {
  const own = FESTIVAL_TEXTS[slug]?.[lang];
  (FESTIVAL_TEXTS[slug] ??= {})[lang] = { ...d, ...Object.fromEntries(Object.entries(own ?? {}).filter(([, v]) => v)) } as FestivalText;
}

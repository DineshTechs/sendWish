import type { SectionKey } from '../festivals/types';
import hi1 from './hi-1';
import hi2 from './hi-2';
import hi3 from './hi-3';
import hi4 from './hi-4';
import hi5 from './hi-5';
import hiWords from './hi-words';
import bn1 from './bn-1';
import bn2 from './bn-2';
import bn3 from './bn-3';
import bn4 from './bn-4';
import bn5 from './bn-5';
import bnWords from './bn-words';
import mr1 from './mr-1';
import mr2 from './mr-2';
import mr3 from './mr-3';
import mr4 from './mr-4';
import mr5 from './mr-5';
import mrWords from './mr-words';
import gu1 from './gu-1';
import gu2 from './gu-2';
import gu3 from './gu-3';
import gu4 from './gu-4';
import gu5 from './gu-5';
import guWords from './gu-words';
import pa1 from './pa-1';
import pa2 from './pa-2';
import pa3 from './pa-3';
import pa4 from './pa-4';
import pa5 from './pa-5';
import paWords from './pa-words';
import ta1 from './ta-1';
import ta2 from './ta-2';
import ta3 from './ta-3';
import ta4 from './ta-4';
import ta5 from './ta-5';
import taWords from './ta-words';
import te1 from './te-1';
import te2 from './te-2';
import te3 from './te-3';
import te4 from './te-4';
import te5 from './te-5';
import teWords from './te-words';
import kn1 from './kn-1';
import kn2 from './kn-2';
import kn3 from './kn-3';
import kn4 from './kn-4';
import kn5 from './kn-5';
import knWords from './kn-words';
import ml1 from './ml-1';
import ml2 from './ml-2';
import ml3 from './ml-3';
import ml4 from './ml-4';
import ml5 from './ml-5';
import mlWords from './ml-words';
import or1 from './or-1';
import or2 from './or-2';
import or3 from './or-3';
import or4 from './or-4';
import or5 from './or-5';
import orWords from './or-words';
import ur1 from './ur-1';
import ur2 from './ur-2';
import ur3 from './ur-3';
import ur4 from './ur-4';
import ur5 from './ur-5';
import urWords from './ur-words';

/**
 * The full text of the festival pages by language, translated from the English text in "festivals".
 * A line "# slug" or "# slug|name|greeting" starts a festival. Every line below it starts with a letter that names its place:
 * S summary, D introduction, M how the date is found, and the sections of the page.
 * All await review by a native speaker.
 */
const FILES: Record<string, string[]> = { hi: [hi1, hi2, hi3, hi4, hi5], bn: [bn1, bn2, bn3, bn4, bn5], mr: [mr1, mr2, mr3, mr4, mr5], gu: [gu1, gu2, gu3, gu4, gu5], pa: [pa1, pa2, pa3, pa4, pa5], ta: [ta1, ta2, ta3, ta4, ta5], te: [te1, te2, te3, te4, te5], kn: [kn1, kn2, kn3, kn4, kn5], ml: [ml1, ml2, ml3, ml4, ml5], or: [or1, or2, or3, or4, or5], ur: [ur1, ur2, ur3, ur4, ur5] };
/** Languages in which every festival page is complete. */
export const FULL_LANGUAGES = Object.keys(FILES);

export interface FestivalDetails { name?: string; greeting?: string; summary?: string; description?: string; dateMethod?: string; sections: Partial<Record<SectionKey, string>> }
const FIELDS = { S: 'summary', D: 'description', M: 'dateMethod' } as const;
const SECTIONS: Record<string, SectionKey> = { H: 'HISTORY', O: 'ORIGIN', W: 'WHY', G: 'SIGNIFICANCE', T: 'TRADITIONS', C: 'CELEBRATION', F: 'FOOD', Y: 'SYMBOLS', R: 'REGIONAL' };

/** Details by festival and language. */
export const DETAILS: Record<string, Record<string, FestivalDetails>> = {};
for (const [lang, files] of Object.entries(FILES)) {
  let now: FestivalDetails = { sections: {} };
  for (const line of files.join('\n').split('\n')) {
    if (!line.trim()) continue;
    const body = line.slice(2).trim();
    const key = line[0]!;
    if (key === '#') {
      const [slug, name, greeting] = body.split('|') as [string, string?, string?];
      now = (DETAILS[slug] ??= {})[lang] ??= { sections: {} };
      if (name) Object.assign(now, { name, greeting });
    } else if (key in FIELDS) now[FIELDS[key as 'S']] = body;
    else if (SECTIONS[key]) now.sections[SECTIONS[key]] = body.replaceAll('¶', '\n\n');
    else throw new Error(`Unknown line in the ${lang} festival text: ${line.slice(0, 40)}`);
  }
}

/** Local names and notes in the "By region" list, by their English wording: "English=translation". */
const WORDS: Record<string, Record<string, string>> = Object.fromEntries(Object.entries({ hi: hiWords, bn: bnWords, mr: mrWords, gu: guWords, pa: paWords, ta: taWords, te: teWords, kn: knWords, ml: mlWords, or: orWords, ur: urWords }).map(([lang, file]) => [lang, Object.fromEntries(file.trim().split('\n').map((l) => l.split('=') as [string, string]))]));
export const regionText = <T extends string | null>(text: T, lang: string): T | string => (text && WORDS[lang]?.[text]) || text;

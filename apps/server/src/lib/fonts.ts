import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import * as hb from 'harfbuzzjs';
import wawoff2 from 'wawoff2';
import { ROOT } from './config';

/**
 * Text for images, drawn as outlines.
 * HarfBuzz, the shaping engine browsers use, joins and places the letters of every Indian script and of Urdu.
 * Each typeface comes as one file per script, so a line is split into runs by the file that contains the letters.
 */
interface Face { font: hb.Font; upem: number; letters: Set<number>; outlines: Map<number, string> }
export interface Style { family: string; faces: Face[] }

const require = createRequire(path.join(ROOT, 'apps/web/package.json'));
const noto = (id: string, script: string) => [`${id}/files/${id}-${script}-500-normal`];
const FILES: Record<string, string[]> = {
  'Rozha One': ['rozha-one/files/rozha-one-latin-400-normal', 'rozha-one/files/rozha-one-devanagari-400-normal', 'rozha-one/files/rozha-one-latin-ext-400-normal'],
  Mukta: ['mukta/files/mukta-latin-400-normal', 'mukta/files/mukta-devanagari-400-normal', 'mukta/files/mukta-latin-ext-400-normal'],
  Kalam: ['kalam/files/kalam-latin-400-normal', 'kalam/files/kalam-devanagari-400-normal'],
  'Great Vibes': ['great-vibes/files/great-vibes-latin-400-normal'],
  Cinzel: ['cinzel/files/cinzel-latin-600-normal'],
  Poppins: ['poppins/files/poppins-latin-500-normal'],
  'Noto Sans Bengali': noto('noto-sans-bengali', 'bengali'),
  'Noto Sans Gurmukhi': noto('noto-sans-gurmukhi', 'gurmukhi'),
  'Noto Sans Gujarati': noto('noto-sans-gujarati', 'gujarati'),
  'Noto Sans Tamil': noto('noto-sans-tamil', 'tamil'),
  'Noto Sans Telugu': noto('noto-sans-telugu', 'telugu'),
  'Noto Sans Kannada': noto('noto-sans-kannada', 'kannada'),
  'Noto Sans Malayalam': noto('noto-sans-malayalam', 'malayalam'),
  'Noto Sans Oriya': noto('noto-sans-oriya', 'oriya'),
  'Noto Nastaliq Urdu': noto('noto-nastaliq-urdu', 'arabic'),
};

/** The unpacker reuses one block of memory, so files are unpacked strictly one after another and copied at once. */
let queue: Promise<unknown> = Promise.resolve();
function unpack(woff2: Buffer): Promise<ArrayBuffer> {
  const next = queue.then(async () => new Uint8Array(await wawoff2.decompress(woff2)).buffer);
  queue = next.catch(() => {});
  return next;
}
const ready = new Map<string, Promise<Face[]>>();
function facesOf(family: string): Promise<Face[]> {
  let p = ready.get(family);
  if (!p) {
    p = Promise.all((FILES[family] ?? []).map(async (f) => {
      const face = new hb.Face(new hb.Blob(await unpack(fs.readFileSync(require.resolve(`@fontsource/${f}.woff2`)))));
      return { font: new hb.Font(face), upem: face.upem, letters: new Set(face.collectUnicodes()), outlines: new Map<number, string>() };
    }));
    p.catch(() => ready.delete(family));
    ready.set(family, p);
  }
  return p;
}
/** A typeface with others behind it for the letters it lacks. */
export const style = async (family: string, ...others: string[]): Promise<Style> => ({ family, faces: [...new Set((await Promise.all([family, ...others].map(facesOf))).flat())] });

const isRtl = (c: number) => (c >= 0x590 && c <= 0x8ff && !(c >= 0x660 && c <= 0x669) && !(c >= 0x6f0 && c <= 0x6f9)) || (c >= 0xfb1d && c <= 0xfefc);
const isMark = /\p{M}|\u200c|\u200d/u;
interface Run { face: Face; text: string; rtl: boolean }
function runs(text: string, faces: Face[]): Run[] {
  const out: Run[] = [];
  for (const ch of text) {
    const c = ch.codePointAt(0)!;
    const last = out.at(-1);
    if (last && isMark.test(ch)) {
      last.text += ch;
      continue;
    }
    // Spaces and punctuation stay with the letters before them; digits and letters set their own direction.
    const rtl = isRtl(c) || (/[^\p{L}\p{N}]/u.test(ch) && (last?.rtl ?? false));
    const face = last?.face.letters.has(c) ? last.face : faces.find((f) => f.letters.has(c));
    if (!face) continue;
    if (last && last.face === face && last.rtl === rtl) last.text += ch;
    else out.push({ face, text: ch, rtl });
  }
  return out;
}
interface Glyph { d: string; x: number; y: number; k: number }
interface Line { width: number; glyphs: Glyph[] }
const shaped = new Map<string, Line>();
/** One line at size 1, with x growing to the right and y down. */
function shape(text: string, s: Style): Line {
  const key = `${s.family}|${text}`;
  const hit = shaped.get(key);
  if (hit) return hit;
  const parts = runs(text, s.faces);
  if (parts.some((r) => r.rtl)) parts.reverse();
  const glyphs: Glyph[] = [];
  let x = 0;
  for (const { face, text: part, rtl } of parts) {
    const buffer = new hb.Buffer();
    buffer.addText(part);
    buffer.guessSegmentProperties();
    buffer.setDirection(rtl ? hb.Direction.RTL : hb.Direction.LTR);
    hb.shape(face.font, buffer);
    const places = buffer.getGlyphPositions();
    buffer.getGlyphInfos().forEach(({ codepoint: id }, i) => {
      const at = places[i]!;
      let d = face.outlines.get(id);
      if (d === undefined) face.outlines.set(id, (d = face.font.glyphToPath(id)));
      if (d) glyphs.push({ d, x: x + at.xOffset / face.upem, y: -at.yOffset / face.upem, k: 1 / face.upem });
      x += at.xAdvance / face.upem;
    });
  }
  const line = { width: x, glyphs };
  if (shaped.size > 5000) shaped.clear();
  shaped.set(key, line);
  return line;
}
export const widthOf = (text: string, s: Style) => shape(text, s).width;
/** The line as SVG outlines. y is the baseline. */
export function drawText(text: string, s: Style, o: { x: number; y: number; size: number; fill: string; anchor?: 'start' | 'middle'; opacity?: number }): string {
  const line = shape(text, s);
  const left = o.anchor === 'middle' ? o.x - (line.width * o.size) / 2 : o.x;
  const n = (v: number) => Number(v.toFixed(4));
  return `<g fill="${o.fill}"${o.opacity ? ` opacity="${o.opacity}"` : ''}>${line.glyphs.map((g) => `<path transform="translate(${n(left + g.x * o.size)} ${n(o.y + g.y * o.size)}) scale(${(g.k * o.size).toFixed(6)} ${(-g.k * o.size).toFixed(6)})" d="${g.d}"/>`).join('')}</g>`;
}

import { formatPhone, FONTS, languageInfo, type GreetingView } from '@sendwish/shared';
import { drawScene, drawTile, cardColours, getPalette, MEME, memePicture, textBox, type SceneInput } from '@sendwish/templates';
import { translate } from '@sendwish/content';
import { PDFDocument } from 'pdf-lib';
import sharp from 'sharp';
import { drawText, style, widthOf, type Style } from '../lib/fonts';
import { Resvg } from '../lib/pictures';
import { storage } from '../lib/storage';
import { getSettings } from './site';

/** The site name at the foot of a picture. On a dark scene it sits on a small shade, so it can be read over any drawing. */
function drawBrand(name: string, s: Style, o: { x: number; y: number; size: number; ink?: string; centre?: boolean }) {
  const w = (widthOf(name, s) + 1.1) * o.size;
  const left = o.centre ? o.x - w / 2 : o.x - o.size * 0.55;
  const shade = o.ink ? '' : `<rect x="${left}" y="${o.y - o.size * 1.02}" width="${w}" height="${o.size * 1.42}" rx="${o.size * 0.71}" fill="#000000" opacity="0.32"/>`;
  return shade + drawText(name, s, { x: o.x, y: o.y, size: o.size, fill: o.ink ?? '#ffffff', anchor: o.centre ? 'middle' : 'start', opacity: 0.92 });
}

/** No emoji font is bundled, so emoji are left out of images. They still show on the page. */
const plain = (s: string) => s.replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u{1F3FB}-\u{1F3FF}]/gu, '').replace(/ {2,}/g, ' ').trim();
const graphemes = new Intl.Segmenter('en', { granularity: 'grapheme' });

/** Text arrives as outlines, so the renderer needs no fonts. */
const toPng = (svg: string) => Buffer.from(new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng());

function wrap(text: string, s: Style, size: number, max: number): string[] {
  const space = 0.26 * size;
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    let width = 0;
    for (const word of paragraph.split(' ').filter(Boolean)) {
      const w = widthOf(word, s) * size;
      if (line && width + space + w > max) {
        lines.push(line);
        line = '';
        width = 0;
      }
      if (w > max) {
        for (const { segment } of graphemes.segment(word)) {
          const g = widthOf(segment, s) * size;
          if (line && width + g > max) {
            lines.push(line);
            line = '';
            width = 0;
          }
          line += segment;
          width += g;
        }
      } else {
        width += (line ? space : 0) + w;
        line += (line ? ' ' : '') + word;
      }
    }
    lines.push(line);
  }
  return lines;
}

export type Shape = 'og' | 'card';
const SIZES: Record<Shape, [number, number]> = { og: [1200, 630], card: [1080, 1350] };

export async function renderGreeting(g: Omit<GreetingView, 'token' | 'createdAt' | 'expiresAt' | 'template'>, shape: Shape): Promise<Buffer> {
  const [W, H] = SIZES[shape];
  const d = g.design;
  const p = getPalette(d.palette);
  const lang = languageInfo(g.lang);
  const chosen = FONTS.find((f) => f.id === d.font)!;
  const display = (chosen.scripts as readonly string[]).includes(g.lang) ? chosen.family : lang.code === 'en' || lang.code === 'hi' || lang.code === 'mr' ? 'Rozha One' : lang.font;
  const [titleStyle, bodyStyle, base] = await Promise.all([style(display, lang.font, 'Mukta'), style(lang.font, 'Mukta'), style('Mukta')]);
  const bare = Boolean(g.backgroundUrl) || Boolean(d.background);
  const { ink, accent } = cardColours(d);
  const box = textBox(d.layout, W > H);
  const [bx, by, bw, bh] = [box.x * W, box.y * H, box.w * W, box.h * H];
  const centre = box.align === 'center' || lang.dir === 'rtl';
  const photo = g.photoUrl ? await fetchStored(g.photoUrl) : null;
  const meme = d.layout === 'meme';
  // On a tall meme card the heading sits above the picture and the message below it.
  const split = meme && H > W;
  const zones = { top: (MEME.top - 0.03) * H, bottom: (box.y + box.h - MEME.bottom - 0.02) * H };
  const photoSize = photo && !meme ? Math.min(bw, bh) * 0.3 : 0;

  const title = plain(g.title);
  const message = plain(g.message);
  const recipient = g.recipientName ? translate(g.lang, 'greeting.for', { name: plain(g.recipientName) }) : '';
  const sender = g.senderName && (plain(g.senderName) || '–');
  const lead = lang.leading;
  // The largest size at which everything fits.
  let scale = 1;
  let layout: { lines: string[]; size: number; style: Style; fill: string; gap: number }[] = [];
  let total = 0;
  let head = 0;
  for (; scale > 0.28; scale -= 0.06) {
    const s = Math.min(bw, bh * 1.15) * scale;
    const t = Math.min(s * (meme ? 0.105 : display === 'Great Vibes' ? 0.17 : 0.145), W > H ? 92 : 120);
    const m = Math.min(s * (meme ? 0.078 : 0.066), meme ? 74 : 44);
    const by = meme ? m * 0.62 : m;
    layout = [
      { lines: wrap(title, titleStyle, t, bw), size: t, style: titleStyle, fill: accent, gap: split ? 0 : t * (meme ? 0.5 : 0.28) },
      ...(recipient ? [{ lines: wrap(recipient, bodyStyle, m, bw), size: m, style: bodyStyle, fill: ink, gap: m * 0.3 }] : []),
      { lines: wrap(message, bodyStyle, m, bw), size: m, style: bodyStyle, fill: ink, gap: m * (meme ? 0.5 : 0.9) },
      ...(sender ? [{ lines: wrap(translate(g.lang, 'greeting.from'), bodyStyle, by * 0.86, bw), size: by * 0.86, style: bodyStyle, fill: ink, gap: 0 }, { lines: wrap(sender, titleStyle, by * 1.5, bw), size: by * 1.5, style: titleStyle, fill: accent, gap: 0 }] : []),
      ...(g.senderPhone ? [{ lines: [formatPhone(g.senderPhone)], size: by * 0.8, style: base, fill: ink, gap: 0 }] : []),
    ];
    const high = (rows: typeof layout) => rows.reduce((sum, l) => sum + l.lines.length * l.size * lineHeight(l.style, lead) + l.gap, 0);
    head = high(layout.slice(0, 1));
    total = photoSize * 1.15 + high(layout);
    if (split ? head <= zones.top && total - head <= zones.bottom : total <= bh) break;
  }

  let y = by + Math.max(0, (bh - total) / 2);
  const x = centre ? bx + bw / 2 : bx;
  let text = '';
  if (photo && meme) {
    const at = memePicture(!split);
    const [pw, ph] = [Math.round(at.w * W), Math.round(at.h * H)];
    text += `<image href="data:image/jpeg;base64,${(await sharp(photo).resize(pw, ph, { fit: 'cover' }).jpeg({ quality: 84 }).toBuffer()).toString('base64')}" x="${at.x * W}" y="${at.y * H}" width="${pw}" height="${ph}"/>`;
  } else if (photo) {
    const cx = centre ? x : bx + photoSize / 2;
    const uri = `data:image/jpeg;base64,${(await sharp(photo).resize(480, 480, { fit: 'cover' }).jpeg({ quality: 84 }).toBuffer()).toString('base64')}`;
    text += `<clipPath id="ph"><circle cx="${cx}" cy="${y + photoSize / 2}" r="${photoSize / 2}"/></clipPath><image href="${uri}" x="${cx - photoSize / 2}" y="${y}" width="${photoSize}" height="${photoSize}" clip-path="url(#ph)"/><circle cx="${cx}" cy="${y + photoSize / 2}" r="${photoSize / 2}" fill="none" stroke="${p.a}" stroke-width="5"/>`;
    y += photoSize * 1.15;
  }
  if (split) y = by + Math.max(0, (zones.top - head) / 2);
  for (const [i, l] of layout.entries()) {
    if (split && i === 1) y = (MEME.bottom + 0.012) * H + Math.max(0, (zones.bottom - (total - head)) / 2);
    const step = l.size * lineHeight(l.style, lead);
    for (const row of l.lines) {
      text += drawText(row, l.style, { x, y: y + step / 2 + l.size * 0.34, size: l.size, fill: l.fill, anchor: centre ? 'middle' : 'start' });
      y += step;
    }
    y += l.gap;
  }

  const image = g.backgroundUrl ? await fetchStored(g.backgroundUrl) : null;
  const under = image
    ? `<image href="data:image/jpeg;base64,${(await sharp(image).resize(W, H, { fit: 'cover' }).jpeg({ quality: 84 }).toBuffer()).toString('base64')}" width="${W}" height="${H}"/><rect width="${W}" height="${H}" fill="${d.tone === 'light' ? '#ffffff' : '#000000'}" opacity=".35"/>`
    : d.background ? `<rect width="${W}" height="${H}" fill="${d.background}"/>` : '';
  const scene: SceneInput = { scene: d.scene, palette: d.palette, layout: d.layout, tone: d.tone, bare };
  const brand = drawBrand((await getSettings()).siteName, base, { x: W / 2, y: H - (shape === 'og' ? 16 : 24), size: shape === 'og' ? 22 : 28, ink: split || (!meme && d.tone === 'light' && !bare) ? p.ink : undefined, centre: true });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${under}${drawScene(scene, W, H, 'i')}${text}${brand}</svg>`;
  return toPng(svg);
}

const lineHeight = (s: Style, lead: number) => (s.family === 'Noto Nastaliq Urdu' ? 2.2 : s.family === 'Rozha One' || s.family === 'Cinzel' || s.family === 'Great Vibes' ? 1.18 : Math.min(lead, 1.6));
/** Files we stored ourselves, looked up by key. Never fetches an outside address. */
const fetchStored = (url: string) => storage.get(url.slice(storage.url('').length));

/** Under 300 KB, the size above which WhatsApp may skip the preview picture. */
export async function toPreviewJpeg(png: Buffer): Promise<Buffer> {
  for (const quality of [84, 74, 62, 48]) {
    const out = await sharp(png).jpeg({ quality, mozjpeg: true }).toBuffer();
    if (out.length < 290_000 || quality === 48) return out;
  }
  return png;
}

export async function toPdf(png: Buffer, title: string): Promise<Buffer> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(title);
  pdf.setCreator('UtsavWish');
  const image = await pdf.embedJpg(await sharp(png).jpeg({ quality: 92 }).toBuffer());
  // 5 x 6.25 inches, a common greeting-card size with the same shape as the picture.
  const page = pdf.addPage([360, 450]);
  page.drawImage(image, { x: 0, y: 0, width: 360, height: 450 });
  return Buffer.from(await pdf.save());
}

/** Preview picture for ordinary pages: the festival's scene with a title. */
export async function renderPageImage(title: string, subtitle: string, scene: string, palette: string, lang = 'en'): Promise<Buffer> {
  const p = getPalette(palette);
  const { font } = languageInfo(lang);
  const lead = font === 'Mukta' ? 1.1 : font === 'Noto Nastaliq Urdu' ? 2 : 1.4;
  const [large, small] = await Promise.all([font === 'Mukta' ? style('Rozha One', 'Mukta') : style(font, 'Mukta'), style(font, 'Mukta')]);
  let size = 92;
  let lines = wrap(plain(title), large, size, 600);
  while (lines.length > 3 && size > 44) lines = wrap(plain(title), large, (size -= 8), 600);
  const top = 315 - (lines.length * size * lead) / 2 + size * 0.5;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">${drawScene({ scene, palette, layout: 'spread', tone: 'dark' }, 1200, 630, 'o')}${lines.map((l, i) => drawText(l, large, { x: 72, y: top + i * size * lead, size, fill: p.glow })).join('')}${drawText(plain(subtitle).slice(0, 48), small, { x: 74, y: top + lines.length * size * lead + 6, size: 32, fill: '#ffffff' })}</svg>`;
  return toPreviewJpeg(toPng(svg));
}

/** A festival picture for pages and image search, 4:3, with its greeting and the name of the site. */
export async function renderFestivalPicture(greeting: string, scene: string, palette: string, lang: string): Promise<Buffer> {
  const [W, H] = [1200, 900];
  const p = getPalette(palette);
  const { font } = languageInfo(lang);
  const lead = font === 'Mukta' ? 1.1 : font === 'Noto Nastaliq Urdu' ? 2 : 1.4;
  const [large, small] = await Promise.all([font === 'Mukta' ? style('Rozha One', 'Mukta') : style(font, 'Mukta'), style('Mukta')]);
  const max = W * 0.44;
  let size = 100;
  let lines = wrap(plain(greeting), large, size, max);
  while ((lines.length > 4 || lines.some((l) => widthOf(l, large) * size > max)) && size > 40) lines = wrap(plain(greeting), large, (size -= 6), max);
  const top = H / 2 - (lines.length * size * lead) / 2 + size * 0.8;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${drawScene({ scene, palette, layout: 'spread', tone: 'dark' }, W, H, 'f')}${lines.map((l, i) => drawText(l, large, { x: 72, y: top + i * size * lead, size, fill: p.glow })).join('')}${drawBrand((await getSettings()).siteName, small, { x: 88, y: H - 40, size: 26 })}</svg>`;
  return toPreviewJpeg(toPng(svg));
}

export const tileSvg = (scene: string, palette: string, w: number, h: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${drawTile(scene, palette, w, h, 't')}</svg>`;
export const sceneSvg = (scene: SceneInput, w: number, h: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${drawScene(scene, w, h, 's')}</svg>`;

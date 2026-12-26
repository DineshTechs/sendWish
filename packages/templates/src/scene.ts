import { CHARACTERS } from './characters';
import { mandala, MOTIFS, ornaments, type Motif } from './motifs';
import { getPalette, type Palette } from './palettes';

export type LayoutId = 'spread' | 'centered' | 'card' | 'wreath' | 'minimal' | 'band' | 'arch' | 'meme';
export const LAYOUTS: LayoutId[] = ['spread', 'centered', 'card', 'wreath', 'minimal', 'band', 'arch', 'meme'];

const DRAWINGS: Record<string, Motif> = { ...MOTIFS, ...CHARACTERS };
export const MOTIF_IDS = Object.keys(DRAWINGS);

export interface Box { x: number; y: number; w: number; h: number }
export interface SceneInput {
  scene: string;
  palette: string;
  layout: LayoutId;
  tone: 'dark' | 'light';
  /** Hide the drawn backdrop, for photo or uploaded-image backgrounds. */
  bare?: boolean;
}

const { marigoldHead, leafShape, blossom, polar, n, times, circle, line, path, rect } = ornaments;

/** Small deterministic generator, so server and browser draw exactly the same picture. */
function random(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Meme cards on a tall canvas: a caption above the picture and one below it, as fractions of the height. */
export const MEME = { top: 0.235, bottom: 0.7 };
/** The picture of a meme card, which a photo can fill. */
export const memePicture = (landscape: boolean): Box => (landscape ? { x: 0.5, y: 0, w: 0.5, h: 1 } : { x: 0, y: MEME.top, w: 1, h: MEME.bottom - MEME.top });

/** Where the text goes, as fractions of the canvas. The browser and the image renderer share this. */
export function textBox(layout: LayoutId, landscape: boolean): Box & { align: 'start' | 'center' } {
  if (landscape) {
    switch (layout) {
      case 'spread': return { x: 0.07, y: 0.1, w: 0.46, h: 0.8, align: 'start' };
      case 'band': return { x: 0.07, y: 0.12, w: 0.5, h: 0.76, align: 'start' };
      case 'minimal': return { x: 0.25, y: 0.3, w: 0.5, h: 0.6, align: 'center' };
      case 'card': return { x: 0.46, y: 0.14, w: 0.44, h: 0.72, align: 'center' };
      case 'wreath': return { x: 0.32, y: 0.2, w: 0.36, h: 0.6, align: 'center' };
      case 'arch': return { x: 0.335, y: 0.22, w: 0.33, h: 0.68, align: 'center' };
      case 'meme': return { x: 0.04, y: 0.1, w: 0.42, h: 0.78, align: 'center' };
      case 'centered': return { x: 0.22, y: 0.2, w: 0.56, h: 0.64, align: 'center' };
    }
  }
  switch (layout) {
    case 'spread': return { x: 0.08, y: 0.12, w: 0.84, h: 0.42, align: 'center' };
    case 'band': return { x: 0.09, y: 0.42, w: 0.82, h: 0.48, align: 'start' };
    case 'minimal': return { x: 0.1, y: 0.4, w: 0.8, h: 0.46, align: 'center' };
    case 'card': return { x: 0.13, y: 0.42, w: 0.74, h: 0.44, align: 'center' };
    case 'wreath': return { x: 0.15, y: 0.25, w: 0.7, h: 0.5, align: 'center' };
    case 'arch': return { x: 0.16, y: 0.24, w: 0.68, h: 0.4, align: 'center' };
    case 'meme': return { x: 0.06, y: 0.01, w: 0.88, h: 0.945, align: 'center' };
    case 'centered': return { x: 0.13, y: 0.2, w: 0.74, h: 0.44, align: 'center' };
  }
}

/** Text sits on a light surface when the card itself is light or the layout has a paper panel. */
export const isLightSurface = (layout: LayoutId, tone: 'dark' | 'light') => tone === 'light' || layout === 'card' || layout === 'arch' || layout === 'meme';

function garland(w: number, p: Palette, size: number) {
  const swags = Math.max(2, Math.round(w / (size * 13)));
  const span = w / swags;
  return times(swags, (s) =>
    times(11, (i) => {
      const t = i / 10;
      return marigoldHead(s * span + t * span, -size * 0.2 + Math.sin(t * Math.PI) * size * 2.6, size * 0.62, i % 2 ? p.b : p.a, i % 2 ? p.a : p.c);
    }) + leafShape(s * span, 0, size / 30, 180, '#2f8a4b', p.b) + leafShape(s * span, 0, size / 34, 150, '#3aa35b', p.b) + leafShape(s * span, 0, size / 34, 210, '#3aa35b', p.b),
  );
}

function backdrop(w: number, h: number, p: Palette, tone: 'dark' | 'light', rand: () => number, id: string) {
  const u = Math.min(w, h);
  if (tone === 'light') {
    return rect(0, 0, w, h, p.paper) + `<g opacity=".1">${`<g transform="translate(${n(w)} 0)">${mandala(p, u * 0.42)}</g><g transform="translate(0 ${n(h)})">${mandala(p, u * 0.42)}</g>`}</g>`;
  }
  return (
    `<linearGradient id="${id}bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.bg[0]}"/><stop offset=".55" stop-color="${p.bg[1]}"/><stop offset="1" stop-color="${p.bg[2]}"/></linearGradient>` +
    rect(0, 0, w, h, `url(#${id}bg)`) +
    times(46, () => circle(rand() * w, rand() * h * 0.75, u * (0.0012 + rand() * 0.0028), p.glow, `opacity="${n(0.25 + rand() * 0.6)}"`)) +
    times(9, () => circle(rand() * w, rand() * h, u * (0.02 + rand() * 0.05), p.a, `opacity="${n(0.04 + rand() * 0.07)}"`))
  );
}

const place = (motif: string, x: number, y: number, r: number) => `<g transform="translate(${n(x)} ${n(y)}) scale(${n(r / 100)})">${motif}</g>`;

function thinFrame(w: number, h: number, m: number, stroke: string, width: number) {
  const corner = (x: number, y: number, sx: number, sy: number) =>
    `<g transform="translate(${n(x)} ${n(y)}) scale(${sx * width} ${sy * width})">${line('M0 30C0 12 12 0 30 0M6 34C6 18 18 6 34 6', stroke, 1.6)}${circle(9, 9, 3.4, stroke)}${path('M14 14C26 12 32 18 34 28C24 30 16 26 14 14Z', stroke)}</g>`;
  return rect(m, m, w - 2 * m, h - 2 * m, 'none', width * 6, `stroke="${stroke}" stroke-width="${n(width)}"`) + corner(m * 1.35, m * 1.35, 1, 1) + corner(w - m * 1.35, m * 1.35, -1, 1) + corner(m * 1.35, h - m * 1.35, 1, -1) + corner(w - m * 1.35, h - m * 1.35, -1, -1);
}

/** Inner SVG markup for a greeting background. Safe to inline: it never contains user input. */
export function drawScene(input: SceneInput, w: number, h: number, id = 's'): string {
  const p = getPalette(input.palette);
  const motif = (DRAWINGS[input.scene] ?? MOTIFS.lights)(p, `${id}m`);
  const rand = random(`${input.scene}${input.palette}${input.layout}`);
  const landscape = w > h * 1.05;
  const u = Math.min(w, h);
  const { layout, tone } = input;
  const back = input.bare ? '' : backdrop(w, h, p, tone, rand, id);
  const hang = tone === 'dark' && !input.bare ? garland(w, p, u * 0.036) : '';

  switch (layout) {
    case 'spread':
      return back + hang + (landscape ? place(motif, w * 0.75, h * 0.55, h * 0.36) : place(motif, w * 0.5, h * 0.755, Math.min(w * 0.42, h * 0.23)));
    case 'centered':
      return back + hang + thinFrame(w, h, u * 0.045, p.a, u * 0.0035) +
        (landscape ? place(motif, w * 0.13, h * 0.72, h * 0.17) + place(motif.replaceAll(`${id}m`, `${id}k`), w * 0.87, h * 0.72, h * 0.17) : place(motif, w * 0.5, h * 0.8, Math.min(w * 0.3, h * 0.15)));
    case 'card': {
      const b = landscape ? { x: 0.42, y: 0.08, w: 0.52, h: 0.84 } : { x: 0.07, y: 0.38, w: 0.86, h: 0.53 };
      const [x, y, bw, bh] = [b.x * w, b.y * h, b.w * w, b.h * h];
      return back + (landscape ? place(motif, w * 0.21, h * 0.54, h * 0.32) : place(motif, w * 0.5, h * 0.205, Math.min(w * 0.36, h * 0.175))) +
        rect(x + u * 0.008, y + u * 0.012, bw, bh, '#000000', u * 0.03, 'opacity=".22"') + rect(x, y, bw, bh, p.paper, u * 0.03) + rect(x + u * 0.02, y + u * 0.02, bw - u * 0.04, bh - u * 0.04, 'none', u * 0.02, `stroke="${p.a}" stroke-width="${n(u * 0.0028)}"`);
    }
    case 'wreath': {
      const cx = w / 2, cy = h / 2;
      const rx = landscape ? h * 0.43 * 1.18 : w * 0.43, ry = landscape ? h * 0.43 : Math.min(h * 0.33, w * 0.58);
      return back + times(44, (i) => {
        if (Math.abs(i - 11) < 4) return '';
        const [a, b] = polar(1, i * (360 / 44));
        const x = cx + a * rx, y = cy + b * ry, s = u * 0.024 * (0.8 + rand() * 0.7);
        return i % 3 === 0 ? blossom(x, y, s * 1.7, i % 2 ? p.c : p.a, p.b, 6, i * 13) : i % 3 === 1 ? leafShape(x, y, s / 24, i * (360 / 44) + 90 + (i % 2 ? 40 : -40), '#4a9a5c', '#8fce9a') : marigoldHead(x, y, s, p.b, p.a);
      }) + place(motif, cx, cy + ry * (landscape ? 0.9 : 1), u * (landscape ? 0.12 : 0.15));
    }
    case 'minimal':
      return back + (landscape ? place(motif, w * 0.5, h * 0.17, h * 0.13) : place(motif, w * 0.5, h * 0.23, Math.min(w * 0.24, h * 0.13))) + line(`M${n(w * 0.44)} ${n(h * 0.93)}H${n(w * 0.56)}`, p.a, u * 0.004);
    case 'band': {
      const fill = tone === 'light' ? p.bg[1] : p.paper;
      return back + (landscape
        ? path(`M${n(w * 0.66)} 0H${w}V${h}H${n(w * 0.6)}Z`, fill) + path(`M${n(w * 0.645)} 0H${n(w * 0.66)}L${n(w * 0.6)} ${h}H${n(w * 0.585)}Z`, p.a) + place(motif, w * 0.82, h * 0.52, h * 0.29)
        : path(`M0 0H${w}V${n(h * 0.33)}L0 ${n(h * 0.37)}Z`, fill) + path(`M0 ${n(h * 0.37)}L${w} ${n(h * 0.33)}V${n(h * 0.34)}L0 ${n(h * 0.38)}Z`, p.a) + place(motif, w * 0.5, h * 0.185, Math.min(w * 0.33, h * 0.155)));
    }
    case 'meme': {
      const box = memePicture(landscape);
      const [cx, cy, r] = [(box.x + box.w / 2) * w, (box.y + box.h / 2) * h, Math.min(box.w * w, box.h * h) * 0.47];
      const far = Math.hypot(w, h);
      const rays = input.bare ? '' : `<g opacity=".16">${times(12, (i) => { const [a, b] = polar(far, i * 30), [c, d] = polar(far, i * 30 + 15); return path(`M${n(cx)} ${n(cy)}L${n(cx + a)} ${n(cy + b)}L${n(cx + c)} ${n(cy + d)}Z`, p.a); })}</g>`;
      const edge = u * 0.008;
      return back + rays + place(motif, cx, cy, r) + (landscape
        ? rect(0, 0, box.x * w, h, p.paper) + rect(box.x * w - edge, 0, edge, h, p.a)
        : rect(0, 0, w, MEME.top * h, p.paper) + rect(0, MEME.top * h - edge, w, edge, p.a) + rect(0, MEME.bottom * h, w, h - MEME.bottom * h, p.paper) + rect(0, MEME.bottom * h, w, edge, p.a));
    }
    case 'arch': {
      const aw = landscape ? h * 0.82 : w * 0.86, x = (w - aw) / 2, top = h * (landscape ? 0.05 : 0.09), foot = landscape ? h : h * 0.7, r = aw / 2;
      const shape = (g: number) => `M${n(x + g)} ${n(foot)}V${n(top + r * 0.9)}C${n(x + g)} ${n(top + r * 0.42)} ${n(x + aw * 0.3)} ${n(top + r * 0.34)} ${n(w / 2)} ${n(top + g)}C${n(x + aw * 0.7)} ${n(top + r * 0.34)} ${n(x + aw - g)} ${n(top + r * 0.42)} ${n(x + aw - g)} ${n(top + r * 0.9)}V${n(foot)}Z`;
      return back + path(shape(-u * 0.018), p.a) + path(shape(0), p.paper) + path(shape(u * 0.018), 'none', `stroke="${p.a}" stroke-width="${n(u * 0.0026)}"`) +
        (landscape ? place(motif, w * 0.14, h * 0.7, h * 0.22) + place(motif.replaceAll(`${id}m`, `${id}k`), w * 0.86, h * 0.7, h * 0.22) : place(motif, w * 0.5, h * 0.825, Math.min(w * 0.33, h * 0.155)));
    }
  }
}

/** Motif alone on a festival-coloured tile, for list cards and icons. */
export function drawTile(scene: string, palette: string, w: number, h: number, id: string): string {
  const p = getPalette(palette);
  const motif = (DRAWINGS[scene] ?? MOTIFS.lights)(p, `${id}m`);
  return backdrop(w, h, p, 'dark', random(scene + palette), id) + place(motif, w / 2, h * 0.53, Math.min(w, h) * 0.4);
}

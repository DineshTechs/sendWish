import { getPalette } from './palettes';
import { isLightSurface, type LayoutId } from './scene';

/** WCAG relative luminance of #rrggbb. */
export function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
export const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x! + 0.05) / (y! + 0.05);
};

/** Text colours of a card. The page and the image renderer share this, so both always look the same. */
export function cardColours(d: { palette: string; layout: LayoutId; tone: 'dark' | 'light'; background: string | null; textColour: string | null }) {
  const p = getPalette(d.palette);
  const light = d.background ? luminance(d.background) > 0.45 || isLightSurface(d.layout, 'dark') : isLightSurface(d.layout, d.tone);
  const surface = isLightSurface(d.layout, 'dark') ? p.paper : (d.background ?? (d.tone === 'light' ? p.paper : p.bg[1]));
  return { light, surface, ink: d.textColour ?? (light ? p.ink : '#ffffff'), accent: d.textColour ?? (light ? p.ink : p.glow) };
}

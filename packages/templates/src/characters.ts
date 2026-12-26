/**
 * Original comic characters for the meme cards, drawn in the same box as the motifs (about -100..100, standing on y = 95).
 * Their feelings are in the eyes, the brows and the mouth, so a caption above and below is all they need.
 */
import { ornaments } from './motifs';
import type { Motif } from './motifs';

const { circle, line, path, rect, at, times, marigoldHead, n } = ornaments;
const INK = '#2b1a2f';
const oval = (x: number, y: number, rx: number, ry: number, fill: string, extra = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${extra}/>`;
/** An eye. `lid` covers it from above: 0 is wide awake, 1 is closed. `look` moves the pupil. */
const eye = (x: number, y: number, r: number, lid: number, skin: string, look: [number, number] = [0, 0]) =>
  lid >= 1
    ? line(`M${n(x - r)} ${n(y)}Q${n(x)} ${n(y + r * 0.8)} ${n(x + r)} ${n(y)}`, INK, 3.4)
    : circle(x, y, r, '#ffffff', `stroke="${INK}" stroke-width="2.6"`) + circle(x + look[0], y + look[1], r * 0.5, INK) + circle(x + look[0] - r * 0.16, y + look[1] - r * 0.18, r * 0.15, '#ffffff') +
      (lid > 0 ? path(`M${n(x - r - 1.6)} ${n(y - r - 2)}H${n(x + r + 1.6)}V${n(y - r + lid * 2 * r)}H${n(x - r - 1.6)}Z`, skin) + line(`M${n(x - r)} ${n(y - r + lid * 2 * r)}H${n(x + r)}`, INK, 3) : '');
const brow = (x: number, y: number, w: number, tilt: number) => line(`M${n(x - w)} ${n(y + tilt)}Q${n(x)} ${n(y - 5)} ${n(x + w)} ${n(y - tilt)}`, INK, 4.6);

export const CHARACTERS = {
  // Arms folded, one brow up, not impressed at all.
  'meme-cat': () => {
    const f = '#f0a04b', d = '#cf7527', cream = '#fff1da';
    return path('M58 88C100 84 104 40 82 28C76 26 74 34 78 40C86 56 76 70 54 72Z', d) + path('M-62 96C-66 40 -44 16 0 16C44 16 66 40 62 96Z', f) + path('M-30 96C-32 56 -20 44 0 44C20 44 32 56 30 96Z', cream) +
      path('M-58 -28L-62 -84L-24 -62Z', f) + path('M58 -28L62 -84L24 -62Z', f) + path('M-52 -46L-54 -70L-36 -60Z', '#ffb7b0') + path('M52 -46L54 -70L36 -60Z', '#ffb7b0') +
      oval(0, -20, 64, 50, f) + line('M0 -68V-54M-14 -66L-11 -54M14 -66L11 -54', d, 5) + line('M-62 -14L-46 -12M-60 0L-46 -4M62 -14L46 -12M60 0L46 -4', d, 5) +
      oval(-12, 6, 16, 13, cream) + oval(12, 6, 16, 13, cream) + eye(-25, -22, 14, 0.52, f, [3, 4]) + eye(25, -22, 14, 0.36, f, [3, 3]) + brow(-25, -42, 13, 0) + brow(26, -48, 13, -4) +
      path('M-6 -3H6L0 4Z', '#e0566b') + line('M-13 15Q0 7 13 15', INK, 3.4) + line('M-34 4L-72 0M-34 9L-70 14M34 4L72 0M34 9L70 14', '#ffffff', 2, 'opacity=".9"') +
      path('M-60 52C-40 40 0 48 34 62C44 68 36 80 24 76C-8 66 -34 68 -52 72Z', f, `stroke="${d}" stroke-width="3"`) + path('M60 50C40 40 6 54 -30 66C-42 72 -34 84 -22 80C6 70 34 66 54 70Z', f, `stroke="${d}" stroke-width="3"`) + line('M-26 72L-34 74M-24 77L-31 80', d, 2.6);
  },
  // The aunt who has one question.
  'meme-auntie': (p) => {
    const skin = '#c98452', hair = '#2a1a22', sari = p.c === '#ffffff' ? '#d8326d' : p.c;
    return path('M-78 98C-76 52 -46 36 0 36C46 36 76 52 78 98Z', sari) + path('M-30 40C-20 66 30 88 70 70L78 98H-44C-50 74 -46 52 -30 40Z', '#ffffff', 'opacity=".16"') + line('M-30 40C-20 68 30 90 76 74', p.b, 6) + rect(-13, 22, 26, 24, skin, 8) +
      circle(0, -70, 21, hair) + times(7, (i) => marigoldHead(-21 + i * 7, -56 - Math.abs(3 - i) * -1.6, 6, '#ffffff', '#f3e9d2')) + oval(0, -20, 49, 50, hair) + path('M-42 -18C-42 -52 -20 -58 0 -58C20 -58 42 -52 42 -18C42 14 22 34 0 34C-22 34 -42 14 -42 -18Z', skin) + path('M-43 -14C-42 -44 -22 -52 0 -58C-14 -44 -30 -36 -43 -14ZM43 -14C42 -44 22 -52 0 -58C14 -44 30 -36 43 -14Z', hair) +
      circle(0, -37, 4.4, '#d3203c') + eye(-18, -14, 11, 0.2, skin, [4, 1]) + eye(18, -14, 11, 0, skin, [4, 0]) + circle(-18, -14, 16, 'none', `stroke="${INK}" stroke-width="3.4"`) + circle(18, -14, 16, 'none', `stroke="${INK}" stroke-width="3.4"`) + line('M-3 -14Q0 -18 3 -14M-34 -16L-43 -20M34 -16L43 -20', INK, 3.4) + brow(-18, -34, 11, 0) + brow(18, -42, 11, -3) +
      line('M0 -6C5 2 4 6 -2 6', '#8d5330', 3) + path('M-13 16C-4 11 8 12 17 9C14 21 -4 25 -13 16Z', '#b3243f') + circle(-42, 6, 4.4, p.a) + circle(42, 6, 4.4, p.a) +
      path('M52 98C46 74 54 56 64 44L72 50C70 62 78 78 80 98Z', skin) + path('M62 48L58 16C58 9 67 9 68 16L73 48Z', skin) + rect(56, 66, 23, 5, p.a, 2.5) + rect(56, 74, 23, 5, p.b, 2.5);
  },
  // Puffed up with self-importance.
  'meme-pigeon': (p) => {
    const g = '#8e9bb5', d = '#66738f';
    return path('M44 40C80 44 98 66 104 90C78 88 54 82 38 70Z', d) + path('M-46 96C-74 40 -34 4 4 4C48 4 72 50 50 96Z', g) + path('M4 30C38 24 60 46 56 78C34 80 6 66 4 30Z', d) + line('M20 44C32 46 42 54 46 64M18 56C28 58 36 64 40 72', g, 3) +
      path('M-38 26C-40 -4 -36 -20 -30 -34C-30 -66 24 -70 28 -34C30 -14 36 0 34 22C10 38 -18 38 -38 26Z', '#3f9e8f') + path('M-39 24C-18 36 12 36 34 20C34 26 36 30 38 34C14 50 -20 50 -40 36Z', '#a45fa8') + path('M-31 -26C-34 -72 32 -74 29 -26C22 -14 -24 -14 -31 -26Z', g) +
      eye(-14, -36, 11, 0.45, g, [-3, 2]) + eye(12, -36, 11, 0.45, g, [-3, 2]) + brow(-14, -54, 10, -3) + brow(12, -54, 10, 3) + path('M-13 -24C-8 -30 4 -30 9 -24C6 -10 -8 -8 -13 -24Z', '#f3a93c') + oval(-2, -26, 9, 4.4, '#ffffff') +
      path('M-26 -62C-16 -92 14 -92 24 -62C8 -68 -10 -68 -26 -62Z', p.c) + circle(0, -87, 6, p.a) + line('M-26 -62C-10 -68 8 -68 24 -62', p.a, 4) + line('M-12 96V104M14 96V104', '#d9614e', 6);
  },
  // A round sweet in dark glasses that knows it will win.
  'meme-sweet': (p) => {
    const y = '#f2a72c', d = '#d4801a';
    return oval(0, 88, 74, 13, '#ffffff') + oval(0, 84, 74, 12, p.a) + oval(0, 82, 58, 8, d) + circle(0, 16, 68, y) + times(34, (i) => { const a = i * 2.4, r = 12 + ((i * 37) % 52); return circle(Math.cos(a) * r, 16 + Math.sin(a) * r, 4 + (i % 3), i % 2 ? '#f9c04f' : d, 'opacity=".8"'); }) +
      path('M-22 -48C-14 -56 -4 -56 0 -48C6 -58 18 -56 22 -48C12 -40 -12 -40 -22 -48Z', '#8bbf4a') + oval(-12, -40, 5, 8, '#fff3d8', 'transform="rotate(30 -12 -40)"') + oval(14, -38, 5, 8, '#fff3d8', 'transform="rotate(-24 14 -38)"') +
      path('M-54 -8H54L50 4C48 22 14 24 8 4L4 0H-4L-8 4C-14 24 -48 22 -50 4Z', INK) + path('M-44 -3L-30 -3L-38 11Z M14 -3L28 -3L20 11Z', '#ffffff', 'opacity=".35"') + path('M-24 38C-4 58 26 52 32 32C20 40 -4 44 -24 38Z', '#7a2c12') + path('M-12 42C2 48 20 44 28 36C20 40 0 43 -12 42Z', '#ffffff') +
      line('M-66 28C-90 24 -92 6 -84 -8', d, 8) + line('M66 28C88 36 92 50 78 58', d, 8) + path('M-92 -8C-94 -18 -82 -30 -78 -20L-76 -8C-76 0 -90 2 -92 -8Z', y);
  },
  // Buried under good wishes.
  'meme-phone': (p) => {
    const bubble = (x: number, y: number, s: number, c: string, k: string) => at(x, y, s, path('M-26 -16C-26 -22 -22 -24 -18 -24H18C22 -24 26 -22 26 -16V6C26 12 22 14 18 14H-6L-18 24V14C-22 14 -26 12 -26 6Z', c) + k);
    const dots = (c: string) => circle(-11, -5, 3.6, c) + circle(0, -5, 3.6, c) + circle(11, -5, 3.6, c);
    const heart = path('M0 8C-18 -4 -13 -18 -5 -17C-2 -16 0 -14 0 -11C0 -14 2 -16 5 -17C13 -18 18 -4 0 8Z', '#ffffff');
    return rect(-46, -72, 92, 168, INK, 16) + rect(-39, -62, 78, 146, p.paper, 8) + rect(-12, -68, 24, 3.4, '#ffffff', 1.7, 'opacity=".5"') + eye(-17, -8, 13, 0, p.paper, [0, -5]) + eye(17, -8, 13, 0, p.paper, [0, -5]) + brow(-18, -28, 11, 5) + brow(18, -28, 11, -5) +
      oval(0, 26, 11, 14, '#7a1f38') + oval(0, 33, 7, 6, '#f07f92') + path('M-37 -2C-42 6 -42 12 -37 12C-32 12 -32 6 -37 -2ZM36 -14C31 -6 31 0 36 0C41 0 41 -6 36 -14Z', '#58b7e8') + line('M-46 40C-74 40 -80 60 -70 72M46 40C74 40 80 60 70 72', INK, 7) +
      bubble(-66, -56, 0.9, '#2fae66', dots('#ffffff')) + bubble(74, -40, 0.95, p.c === '#ffffff' ? '#e8336d' : p.c, heart) + bubble(-74, 6, 0.8, '#3d8fe0', heart) + bubble(76, 14, 0.78, '#2fae66', dots('#ffffff')) + bubble(6, -88, 0.7, p.a, dots(INK)) +
      circle(46, -76, 17, '#e02a3c') + circle(46, -76, 17, 'none', 'stroke="#ffffff" stroke-width="3"') + line('M34 -81H40L36 -77C42 -77 41 -70 34 -71M46 -81V-71M51 -79C52 -82 58 -82 57 -78C57 -76 53 -74 51 -71H58', '#ffffff', 2.8);
  },
  // Wrapped in a blanket, with other plans for the day.
  'meme-sloth': (p) => {
    const f = '#9a7350', face = '#ecd3ad', d = '#5d4029', q = p.b === '#ffffff' ? '#7fa9e6' : p.b;
    return rect(-98, 60, 196, 36, '#ffffff', 16) + rect(-98, 78, 196, 20, '#e7dff0', 8) + rect(-60, -46, 120, 62, '#ffffff', 26) + rect(-60, -46, 120, 62, 'none', 26, 'stroke="#d8cfe6" stroke-width="3"') + circle(0, -12, 50, f) + path('M-36 -14C-38 -44 -14 -46 0 -36C14 -46 38 -44 36 -14C34 12 18 24 0 24C-18 24 -34 12 -36 -14Z', face) +
      path('M-33 -22C-22 -26 -10 -18 -8 -8C-16 -2 -34 0 -40 6C-42 -4 -40 -16 -33 -22ZM33 -22C22 -26 10 -18 8 -8C16 -2 34 0 40 6C42 -4 40 -16 33 -22Z', d) + line('M-28 -10Q-21 -5 -13 -9', '#ffffff', 3.4) + eye(21, -11, 8, 0.6, d, [0, 2]) + oval(0, 2, 8, 5.4, INK) + line('M-13 11Q0 20 15 9', INK, 3.2) + path('M11 13C12 20 16 22 17 17C17 13 14 10 11 13Z', '#8fd0f2') +
      path('M-86 96C-92 42 -56 22 0 26C56 22 92 42 86 96Z', q) + times(4, (i) => line(`M${-60 + i * 40} ${i % 3 ? 27 : 38}V96`, '#ffffff', 5, 'opacity=".5"')) + line('M-88 62H88', '#ffffff', 5, 'opacity=".5"') + path('M-78 40C-50 22 50 22 78 40C70 46 40 38 0 40C-40 38 -70 46 -78 40Z', '#ffffff', 'opacity=".75"') +
      times(3, (i) => at(48 + i * 16, -48 - i * 17, 0.7 + i * 0.28, line('M-7 -7H7L-7 7H7', '#ffffff', 4.4))) + times(2, (i) => at(-32 + i * 64, 38, 1, oval(0, 0, 13, 9, f) + line('M-6 3V12M0 4V13M6 3V12', '#efe3cf', 3.4)));
  },
  // It was full this morning.
  'meme-wallet': (p) => {
    const l = '#a35a2f', d = '#7a3d1b';
    const moth = (x: number, y: number, s: number, r: number) => at(x, y, s, path('M0 0C-10 -16 -24 -12 -22 0C-20 8 -8 8 0 2ZM0 0C10 -16 24 -12 22 0C20 8 8 8 0 2Z', '#e9dcc3', 'stroke="#b9a683" stroke-width="1.6"') + oval(0, 1, 3, 9, '#8f7a56') + line('M-1 -7L-5 -14M1 -7L5 -14', '#8f7a56', 1.6), r);
    return path('M-80 -26C-60 -56 60 -56 80 -26L74 0H-74Z', d) + path('M-66 -26C-50 -42 50 -42 66 -26L60 -8H-60Z', INK) + rect(-86, -16, 172, 108, l, 18) + rect(-78, -8, 156, 92, 'none', 13, `stroke="#f0c391" stroke-width="2.6" stroke-dasharray="7 6" opacity=".8"`) +
      eye(-28, 22, 16, 0.12, l, [0, 5]) + eye(28, 22, 16, 0.12, l, [0, 5]) + brow(-30, -1, 13, 6) + brow(30, -1, 13, -6) + line('M-17 62Q0 46 17 62', INK, 4.6) + path('M-40 38C-48 52 -48 62 -40 62C-32 62 -32 52 -40 38ZM42 40C34 54 34 68 42 68C50 68 50 54 42 40Z', '#6fc3ee') + path('M-40 66C-44 73 -44 78 -40 78C-36 78 -36 73 -40 66Z', '#6fc3ee') +
      moth(-8, -58, 1.05, -14) + moth(36, -80, 0.8, 18) + line('M-4 -46C2 -40 -8 -36 -2 -30M34 -68C30 -58 36 -52 28 -44', '#ffffff', 2, 'stroke-dasharray="3 5" opacity=".7"') + circle(76, 38, 9, p.a) + circle(76, 38, 4, d);
  },
  // Knows everything about everybody. Served hot.
  'meme-chai': (p) => {
    const t = '#c27a3f';
    const steam = (x: number) => line(`M${x} -62C${x - 12} -74 ${x + 12} -82 ${x} -98`, '#ffffff', 5, 'opacity=".6"');
    return steam(-22) + steam(4) + steam(28) + oval(0, 90, 72, 11, '#ffffff') + oval(0, 87, 72, 10, p.b === '#ffffff' ? '#e6dcf4' : p.b) + path('M-52 -48H52L40 86H-40Z', '#ffffff', 'opacity=".38"') + path('M-49 -26H49L40 82C30 88 -30 88 -40 82Z', t) + oval(0, -26, 49, 8, '#dda064') + oval(-12, -27, 12, 3, '#f0c897') + oval(16, -25, 8, 2.4, '#f0c897') + line('M-52 -48H52', '#ffffff', 5, 'opacity=".85"') +
      line('M-43 -40L-34 76', '#ffffff', 5, 'opacity=".45"') + times(3, (i) => line(`M${-22 + i * 22} 62V80`, '#ffffff', 3.4, 'opacity=".28"')) + eye(-17, 6, 12, 0.42, t, [5, 2]) + eye(17, 6, 12, 0.42, t, [5, 2]) + brow(-17, -13, 11, 2) + brow(18, -17, 11, -3) + line('M-12 32C-2 40 14 38 21 26', INK, 4.2) + line('M17 25L25 24', INK, 3.4) +
      line('M48 6C74 2 82 22 66 34', t, 8) + at(58, 58, 1, rect(-15, -9, 46, 18, '#e2a24e', 6) + times(3, (i) => circle(-5 + i * 13, 0, 2, '#a5651f')), 24);
  },
  // Still open at eleven at night.
  'meme-laptop': (p) => {
    const s = p.paper;
    return path('M-94 74H94L104 92C104 97 100 98 96 98H-96C-100 98 -104 97 -104 92Z', '#b9c2d3') + path('M-78 80H78L82 89H-82Z', '#8894ab') + rect(-22, 91, 44, 4, '#8894ab', 2) + rect(-80, -52, 160, 126, '#3b455c', 12) + rect(-72, -44, 144, 110, s, 5) + rect(-72, -44, 144, 14, p.bg[1], 3) + times(3, (i) => circle(-63 + i * 10, -37, 3, ['#ee5b52', '#f4bd3f', '#5cc05e'][i]!)) +
      eye(-28, 0, 17, 0.34, s, [0, 4]) + eye(28, 0, 17, 0.34, s, [0, 4]) + path('M-44 20C-38 28 -18 28 -12 20M12 20C18 28 38 28 44 20', 'none', `stroke="${INK}" stroke-width="2.6" opacity=".45" stroke-linecap="round"`) + brow(-28, -22, 14, 6) + brow(28, -22, 14, -6) + line('M-20 46C-12 38 -6 50 2 44C10 38 14 48 22 42', INK, 4.4) +
      at(66, -62, 1, rect(-30, -19, 60, 38, '#ffffff', 5, `stroke="${INK}" stroke-width="2.6"`) + line('M-28 -16L0 5L28 -16', INK, 2.6) + circle(28, -18, 11, '#e02a3c') + line('M28 -24V-17M28 -13V-12.4', '#ffffff', 3.4), 9) + at(-74, -58, 0.8, rect(-30, -19, 60, 38, '#ffffff', 5, `stroke="${INK}" stroke-width="2.6"`) + line('M-28 -16L0 5L28 -16', INK, 2.6), -14);
  },
  // Party hat on, looking away from what just happened.
  'meme-dog': (p) => {
    const f = '#d9a066', d = '#8a5530', cream = '#fff3e0', hat = p.c === '#ffffff' ? '#e8336d' : p.c;
    return at(0, 11, 0.9, path('M-56 98C-62 50 -34 30 0 30C34 30 62 50 56 98Z', f) + path('M-24 98C-28 60 -14 44 0 44C14 44 28 60 24 98Z', cream) + path('M-46 -40C-74 -44 -84 -8 -74 26C-58 32 -46 10 -42 -8Z', d) + path('M46 -40C74 -44 84 -8 74 26C58 32 46 10 42 -8Z', d) + path('M-50 -14C-50 -50 -24 -60 0 -60C24 -60 50 -50 50 -14C50 20 28 42 0 42C-28 42 -50 20 -50 -14Z', f) +
      path('M8 -58C30 -56 46 -40 46 -14C44 4 26 6 16 -4C8 -14 2 -44 8 -58Z', d, 'opacity=".55"') + oval(0, 18, 27, 21, cream) + eye(-20, -16, 13, 0, f, [7, -1]) + eye(22, -16, 13, 0, f, [7, -1]) + brow(-20, -37, 11, 4) + brow(22, -37, 11, -4) + oval(0, 8, 10, 7, INK) + oval(-3, 6, 3, 1.8, '#ffffff', 'opacity=".6"') + line('M0 15V22M-17 27C-8 31 -4 22 0 22C4 22 8 31 17 27', INK, 3.4) +
      path('M50 -34C44 -24 44 -16 50 -16C56 -16 56 -24 50 -34Z', '#6fc3ee') + path('M-30 -52L4 -104L26 -58C8 -66 -14 -64 -30 -52Z', hat) + line('M-18 -70L16 -78M-8 -86L10 -90', p.b, 5) + circle(4, -104, 8, p.a) + rect(-26, 42, 52, 9, '#c22b45', 4.5) + circle(0, 54, 7, p.a) + oval(-26, 96, 16, 8, f) + oval(26, 96, 16, 8, f));
  },
} satisfies Record<string, Motif>;
export type CharacterId = keyof typeof CHARACTERS;
export const CHARACTER_IDS = Object.keys(CHARACTERS) as CharacterId[];
export const CHARACTER_NAMES: Record<CharacterId, string> = { 'meme-cat': 'Unimpressed cat', 'meme-auntie': 'Curious auntie', 'meme-pigeon': 'Proud pigeon', 'meme-sweet': 'Cool ladoo', 'meme-phone': 'Tired phone', 'meme-sloth': 'Sleepy sloth', 'meme-wallet': 'Empty wallet', 'meme-chai': 'Gossiping tea', 'meme-laptop': 'Overworked laptop', 'meme-dog': 'Guilty dog' };

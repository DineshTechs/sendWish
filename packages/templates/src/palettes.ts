/** bg runs top to bottom on dark cards; paper and ink are used on light cards. */
export interface Palette {
  name: string;
  bg: [string, string, string];
  a: string;
  b: string;
  c: string;
  glow: string;
  paper: string;
  ink: string;
}

const p = (name: string, bg: [string, string, string], a: string, b: string, c: string, glow: string, paper: string, ink: string): Palette => ({ name, bg, a, b, c, glow, paper, ink });

export const PALETTES = {
  marigold: p('Marigold night', ['#1d0b3a', '#4a1259', '#8f2350'], '#ff9d1e', '#ffcf4a', '#e8336d', '#ffe39a', '#fff8ea', '#4a1140'),
  rani: p('Rani pink', ['#5a0638', '#a80f58', '#e2427a'], '#ffd166', '#ff8fb1', '#ffffff', '#ffe0ec', '#fff3f7', '#6a0a3c'),
  gulal: p('Gulal', ['#3a1a78', '#8a2a94', '#f0567a'], '#ffc93c', '#22c7b8', '#ff5d8f', '#fff2b8', '#fffafd', '#46207a'),
  emerald: p('Emerald', ['#04231f', '#0a4a40', '#13766a'], '#f0c75e', '#7fd6b8', '#fff4d6', '#ffe9ab', '#f3fbf6', '#07392f'),
  midnight: p('Midnight', ['#070f2b', '#142456', '#32478f'], '#f6c667', '#9db8ff', '#f4f1ff', '#ffe8b3', '#f4f7ff', '#121f4d'),
  pine: p('Pine and berry', ['#06231c', '#0d3d2e', '#1c5a41'], '#d8343f', '#f1c559', '#f6fbf7', '#ffeec2', '#f7fbf6', '#0c3a2b'),
  tricolour: p('Tricolour', ['#0e1b4d', '#223a86', '#5b7bc9'], '#ff9a2e', '#ffffff', '#1f9a4d', '#ffe7c4', '#ffffff', '#12235f'),
  saffron: p('Saffron dawn', ['#7a1c0a', '#cc4412', '#f59b2c'], '#ffe08a', '#fff3d1', '#8a1538', '#fff0bd', '#fff8ec', '#6e1c0c'),
  peacock: p('Peacock', ['#02283f', '#05506e', '#0e8a94'], '#f5c451', '#4fd0c0', '#5b5bd6', '#ffedb5', '#f0fafb', '#053c55'),
  sky: p('Open sky', ['#1d64b8', '#55a4e8', '#c9e9ff'], '#ff7a3d', '#ffd24a', '#e0447c', '#fff6d6', '#f3faff', '#123f73'),
  harvest: p('Harvest', ['#5b2a08', '#a85a14', '#e6a63a'], '#ffe08a', '#6d9c3a', '#c5402a', '#fff0c0', '#fffaee', '#5a2c0a'),
  leaf: p('Banana leaf', ['#0f3d1c', '#24702f', '#6cab3f'], '#ffd34d', '#fff6d0', '#f27a3a', '#fff3b8', '#f8fcef', '#17461f'),
  crimson: p('Crimson and gold', ['#3d0410', '#8c0f1f', '#c9282d'], '#ffd15c', '#ff8f6b', '#fff1d0', '#ffe5a1', '#fff7f3', '#6c0a17'),
  rose: p('Rose', ['#5c1238', '#b43466', '#f08aa4'], '#ffd9de', '#fff0f0', '#ff4f79', '#ffeaf0', '#fff6f8', '#6b1540'),
  lilac: p('Lilac', ['#2c1c5e', '#6344a8', '#b89be8'], '#ffd76e', '#ffb3d1', '#ffffff', '#fdf0ff', '#faf7ff', '#36236f'),
  ocean: p('Ocean', ['#03283d', '#0a5c7a', '#38a5b5'], '#ffe08c', '#bff0ea', '#ff8d6b', '#e8fffb', '#f2fbfc', '#06425a'),
  pumpkin: p('Pumpkin', ['#170c2b', '#36184f', '#7a2f4a'], '#ff8a1f', '#a4d65e', '#ffd76e', '#ffcf8a', '#fff7ee', '#32173f'),
  slate: p('Slate and brass', ['#101a2c', '#1f3150', '#3c557d'], '#d9b36a', '#a9bcd8', '#ffffff', '#f6e8c8', '#f7f9fc', '#1a2a45'),
  lotus: p('Lotus pond', ['#143049', '#2f6a80', '#8fb9b0'], '#f7a6bd', '#ffe3a6', '#fff3f5', '#fff4d9', '#f7fbf9', '#1b4056'),
  dawn: p('First light', ['#3b3a7a', '#c0628a', '#ffb870'], '#fff0b8', '#ffd18a', '#ff7f66', '#fff7da', '#fff9f1', '#403569'),
} satisfies Record<string, Palette>;

export type PaletteId = keyof typeof PALETTES;
export const PALETTE_IDS = Object.keys(PALETTES) as PaletteId[];
export const getPalette = (id: string): Palette => PALETTES[id as PaletteId] ?? PALETTES.marigold;

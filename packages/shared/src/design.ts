import { z } from 'zod';
import { SOUNDS } from './sounds';

export const FONTS = [
  { id: 'rozha', name: 'Festive poster', family: 'Rozha One', scripts: ['en', 'hi', 'mr'] },
  { id: 'mukta', name: 'Clean', family: 'Mukta', scripts: ['en', 'hi', 'mr'] },
  { id: 'kalam', name: 'Handwritten', family: 'Kalam', scripts: ['en', 'hi', 'mr'] },
  { id: 'vibes', name: 'Calligraphy', family: 'Great Vibes', scripts: ['en'] },
  { id: 'cinzel', name: 'Royal capitals', family: 'Cinzel', scripts: ['en'] },
  { id: 'poppins', name: 'Modern', family: 'Poppins', scripts: ['en'] },
] as const;
export type FontId = (typeof FONTS)[number]['id'];

export const ANIMATIONS = ['none', 'fade', 'rise', 'unfold', 'letters'] as const;
export const EFFECTS = ['none', 'sparkles', 'petals', 'snow', 'confetti', 'fireworks', 'hearts', 'colours', 'embers'] as const;
export const OPENINGS = ['none', 'envelope'] as const;
export const LAYOUT_IDS = ['spread', 'centered', 'card', 'wreath', 'minimal', 'band', 'arch', 'meme'] as const;

const id = z.string().regex(/^[a-z0-9-]{1,40}$/);
export const hexColour = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a colour like #ffcc00');

export const designSchema = z.object({
  scene: id,
  palette: id,
  layout: z.enum(LAYOUT_IDS),
  tone: z.enum(['dark', 'light']),
  font: z.enum(FONTS.map((f) => f.id) as [FontId, ...FontId[]]),
  animation: z.enum(ANIMATIONS),
  effect: z.enum(EFFECTS),
  opening: z.enum(OPENINGS).default('none'),
  /** null means the palette decides. */
  textColour: hexColour.nullable().default(null),
  /** Plain colour behind the card instead of the drawn sky. */
  background: hexColour.nullable().default(null),
  /** Whether the card has a sound, and which one. Cards from before the choice existed play the music box. */
  music: z.boolean().default(false),
  sound: z.enum(SOUNDS).default('box'),
});
export type Design = z.infer<typeof designSchema>;

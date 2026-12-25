/** Sounds a sender can put on a card. All of them are composed in the browser while they play; there are no recordings. */
export const SOUNDS = ['box', 'piano', 'flute', 'bells', 'dhol', 'celebration', 'birds'] as const;
export type SoundId = (typeof SOUNDS)[number];

/** Days of mourning or reflection never get playful styles, falling decorations or loud sounds. */
export const SOLEMN = new Set(['muharram', 'good-friday', 'all-saints-day', 'human-rights-day', 'paryushan', 'get-well-soon', 'condolence', 'world-cancer-day', 'world-aids-day', 'world-mental-health-day', 'kargil-vijay-diwas', 'ash-wednesday', 'yom-kippur', 'memorial-day', 'remembrance-day', 'anzac-day']);
/** Calm occasions that are not solemn, but where a drum would be out of place. */
const CALM = new Set(['sorry', 'miss-you', 'good-night', 'farewell', 'i-love-you', 'thank-you']);

/** Which sounds suit an occasion, best one first. The scene of the card tells what kind of day it is. */
const BY_SCENE: Record<string, SoundId[]> = {
  crescent: ['flute', 'box', 'piano'], kaaba: ['flute', 'box', 'piano'],
  tree: ['bells', 'box', 'celebration', 'piano'], cross: ['bells', 'piano', 'box'],
  candles: ['bells', 'piano', 'box', 'flute'],
  ...Object.fromEntries(['colours', 'dandiya', 'modak', 'goddess', 'wheat', 'mandap', 'trident', 'arrow', 'chariot', 'gudi', 'toran', 'pongal', 'pookalam', 'kites', 'swing'].map((s) => [s, ['dhol', 'bells', 'flute', 'celebration', 'box'] as SoundId[]])),
  ...Object.fromEntries(['lights', 'feather', 'sunriver', 'temple', 'gurdwara', 'rakhi', 'moonsieve', 'veena', 'bodhi', 'prayerflags', 'ahimsa'].map((s) => [s, ['bells', 'flute', 'dhol', 'box', 'piano'] as SoundId[]])),
  ...Object.fromEntries(['confetti', 'balloons', 'trophy', 'cap', 'tricolour', 'redlanterns'].map((s) => [s, ['celebration', 'box', 'dhol', 'piano'] as SoundId[]])),
  ...Object.fromEntries(['earth', 'teacup', 'sunrise', 'sprouts', 'yoga', 'dove'].map((s) => [s, ['birds', 'flute', 'piano', 'box'] as SoundId[]])),
};
export function soundsFor(festival: string, scene: string): SoundId[] {
  if (SOLEMN.has(festival)) return ['piano', 'flute'];
  if (CALM.has(festival)) return ['piano', 'box', 'flute', 'birds'];
  // An Eid night or a prayer night shares its picture with other nights, so it is named here.
  if (festival === 'shab-e-barat') return BY_SCENE.crescent!;
  return BY_SCENE[scene] ?? ['box', 'piano', 'flute', 'celebration', 'birds'];
}

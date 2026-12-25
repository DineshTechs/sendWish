import { GENERAL_SOUNDS, type GeneralSoundId, type SoundId } from '@sendwish/shared';
import { festivalPlayers } from './festival-sounds';
import { BAR, BELL, instruments, STRING, type Player } from './instruments';

/**
 * The sounds of the cards. Each one is an original melody or rhythm that is composed while it plays, from the
 * occasion's name, so the same card always sounds the same. No recordings are used. The few well-known tunes, such
 * as the birthday tune, are all old enough to be in the public domain (see festival-sounds.ts).
 */
const SCALES = [
  [0, 2, 4, 7, 9], // major pentatonic
  [0, 2, 5, 7, 10], // suspended pentatonic
  [0, 4, 5, 7, 11], // bright, with a leading note
];
const LOUDNESS: Record<GeneralSoundId, number> = { box: 0.32, piano: 0.42, flute: 0.4, bells: 0.3, dhol: 0.55, celebration: 0.8, birds: 0.55 };
export function compose(ctx: BaseAudioContext, sound: SoundId, seed: string) {
  const start = ctx.currentTime;
  const general = (GENERAL_SOUNDS as readonly string[]).includes(sound) ? (sound as GeneralSoundId) : null;
  const beats = sound === 'dhol' || sound === 'celebration';
  const master = ctx.createGain();
  master.gain.setValueAtTime(0, start);
  master.gain.linearRampToValueAtTime(general ? LOUDNESS[general] : 0.6, start + (general && !beats ? 1 : 0.1));
  // Keeps loud moments from crackling on small phone speakers.
  const limit = ctx.createDynamicsCompressor();
  master.connect(limit).connect(ctx.destination);
  const echo = ctx.createDelay(1);
  echo.delayTime.value = 0.34;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.28;
  const wet = ctx.createGain();
  wet.gain.value = beats ? 0.12 : general ? 0.7 : 0.3;
  echo.connect(feedback).connect(echo);
  echo.connect(wet).connect(master);

  let h = 7;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const random = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296);
  const scale = SCALES[h % SCALES.length]!;
  const root = 261.63 * 2 ** ((h % 5) / 12);
  const pitch = (degree: number) => root * 2 ** (Math.floor(degree / 5) + scale[((degree % 5) + 5) % 5]! / 12);

  const kit = instruments(ctx, master, echo, random);
  const { struck, hiss, blown, drum, brass, chirp } = kit;

  // A four-bar phrase that returns with small changes, so it sounds like a tune.
  const phrase = Array.from({ length: 16 }, (_, i) => (i % 4 === 0 ? [0, 2, 4, 5][(h >>> (i / 2)) % 4]! : Math.floor(random() * 7) + 1));
  const bass = (i: number) => pitch([0, 3, 2, 0][Math.floor(i / 4)]! - 5);
  const vary = (i: number) => pitch(phrase[i]! + (random() > 0.86 ? 1 : 0));
  /** What happens on each step of sixteen, and how long a step lasts. */
  const PLAYERS: Record<GeneralSoundId, Player> = {
    box: { step: 0.36, play: (i, at) => {
      if (i % 4 === 0) struck(BAR, bass(i), at, 2.6, 0.2);
      if (i % 2 === 0 || random() > 0.45) struck(BAR, vary(i), at, 1.7, 0.24);
    } },
    piano: { step: 0.46, play: (i, at) => {
      if (i % 4 === 0) struck(STRING, bass(i) / 2, at, 3.6, 0.22);
      if (i % 4 === 2) struck(STRING, bass(i) * 1.5, at, 2.4, 0.09);
      if (i % 2 === 0 || random() > 0.7) struck(STRING, vary(i), at + random() * 0.015, 2.6, 0.2);
    } },
    flute: { step: 0.5, play: (i, at) => {
      if (i % 8 === 0) for (const [f, v] of [[root / 2, 0.09], [root * 0.75, 0.05]] as const) blown(f, at, 4.1, v);
      if (i % 4 === 0) blown(vary(i), at, 1.05, 0.24);
      else if (i % 2 === 0 || random() > 0.72) blown(vary(i), at, i % 4 === 2 ? 0.95 : 0.45, 0.19);
    } },
    bells: { step: 0.4, play: (i, at) => {
      if (i % 8 === 0) struck(BELL, root, at, 5, 0.26);
      if (i % 2 === 0 || random() > 0.75) struck(BELL, vary(i) * 2, at, 1.6, 0.08);
    } },
    dhol: { step: 0.155, play: (i, at) => {
      // The deep side on "dha", the thin side in between, in a rolling festive beat.
      const deep = [0, 3, 6, 10, 12].includes(i);
      if (deep) drum(150, 62, at, 0.34, i % 6 === 0 ? 0.6 : 0.45);
      if ([0, 2, 3, 4, 6, 8, 10, 11, 12, 14].includes(i) || random() > 0.8) {
        drum(420, 300, at, 0.09, i % 4 === 0 ? 0.24 : 0.15);
        hiss('bandpass', 2300, at, 0.06, i % 4 === 0 ? 0.3 : 0.17);
      }
      if (i % 4 === 0) struck(BAR, pitch(12), at, 0.3, 0.05);
    } },
    celebration: { step: 0.21, play: (i, at) => {
      const chord = [0, 5, 7, 0][Math.floor(i / 4)]!;
      if (i % 4 === 0) {
        drum(130, 55, at, 0.25, 0.4);
        for (const n of [0, 4, 7]) brass(root * 2 ** ((chord + n) / 12), at, 0.5, 0.09);
      }
      if (i % 4 === 2) hiss('bandpass', 1500, at, 0.13, 0.42);
      hiss('highpass', 7000, at, 0.04, 0.1);
      if (i % 4 !== 3) brass(root * 2 * 2 ** ((chord + [0, 4, 7, 12][(phrase[i]! + i) % 4]!) / 12), at, 0.24, 0.14);
    } },
    birds: { step: 0.42, play: (i, at) => {
      if (i % 8 === 0) for (const f of [root / 2, root * 0.75, root * 1.25]) blown(f, at, 3.5, 0.05);
      if (i % 4 === 0 && random() > 0.35) struck(BAR, vary(i), at, 2, 0.1);
      if (random() > 0.5) {
        const f = 2300 + random() * 1700;
        const times = 2 + Math.floor(random() * 4);
        const volume = 0.05 + random() * 0.09;
        for (let k = 0; k < times; k++) chirp(at + random() * 0.05 + k * 0.13, f * (1 + (k % 2) * 0.12), volume);
      }
    } },
  };
  const own = general ? null : festivalPlayers(kit)[sound as Exclude<SoundId, GeneralSoundId>];
  const { step, play } = own ?? PLAYERS[general!];
  let beat = 0;
  let time = start + 0.15;
  return {
    master,
    schedule(until: number) {
      for (; time < until; time += step) play(own ? beat++ : beat++ % 16, time);
    },
  };
}

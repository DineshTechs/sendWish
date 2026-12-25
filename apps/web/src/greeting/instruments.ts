/** [overtone, loudness, how long it rings compared with the first] */
export type Partials = readonly (readonly [number, number, number])[];
export const BAR: Partials = [[1, 1, 1], [2.01, 0.28, 0.5], [3.98, 0.1, 0.22]];
export const STRING: Partials = [[1, 1, 1], [2, 0.45, 0.7], [3, 0.2, 0.5], [4, 0.1, 0.35], [5, 0.05, 0.25]];
export const BELL: Partials = [[0.5, 0.35, 1], [1, 1, 0.8], [1.19, 0.5, 0.6], [1.5, 0.3, 0.5], [2, 0.45, 0.45], [2.74, 0.25, 0.3], [4.07, 0.12, 0.18]];
/** Bright and buzzing, like a sitar, veena, tumbi or santoor. */
export const WIRE: Partials = [[1, 1, 1], [2, 0.7, 0.8], [3, 0.55, 0.7], [4, 0.35, 0.6], [5.02, 0.28, 0.5], [7.03, 0.14, 0.35]];
/** Warm and short, like a nylon guitar, an oud or a harp. */
export const GUT: Partials = [[1, 1, 1], [2, 0.35, 0.5], [3, 0.12, 0.3]];
export const GONG: Partials = [[1, 1, 1], [1.48, 0.6, 0.8], [2.09, 0.45, 0.6], [2.56, 0.3, 0.5], [3.4, 0.2, 0.3]];

/** Everything a sound is built from: strings, bells, pipes, drums, water and fire, all made while they play. */
export function instruments(ctx: BaseAudioContext, master: AudioNode, echo: AudioNode, random: () => number) {
  const out = (g: AudioNode) => (g.connect(master), g.connect(echo));
  const envelope = (at: number, attack: number, length: number, volume: number) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(volume, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0004, at + length);
    return g;
  };
  /** Something struck or plucked: it starts at once and fades. */
  const struck = (partials: Partials, f: number, at: number, length: number, volume: number) => {
    for (const [ratio, gain, fade] of partials) {
      const osc = ctx.createOscillator();
      const g = envelope(at, 0.012, length * fade, volume * gain);
      osc.frequency.value = f * ratio;
      out(osc.connect(g));
      osc.start(at);
      osc.stop(at + length * fade + 0.05);
    }
  };
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  noise.getChannelData(0).forEach((_, i, d) => (d[i] = random() * 2 - 1));
  const hiss = (type: BiquadFilterType, f: number, at: number, length: number, volume: number) => {
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    src.buffer = noise;
    filter.type = type;
    filter.frequency.value = f;
    out(src.connect(filter).connect(envelope(at, 0.004, length, volume)));
    src.start(at, random() * 0.5);
    src.stop(at + length + 0.05);
  };
  /** A held note that swells and trembles a little, like breath. */
  const blown = (f: number, at: number, length: number, volume: number) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(volume, at + 0.12);
    g.gain.setValueAtTime(volume, at + length * 0.7);
    g.gain.linearRampToValueAtTime(0, at + length);
    const tremble = ctx.createOscillator();
    const depth = ctx.createGain();
    tremble.frequency.value = 5.2;
    depth.gain.setValueAtTime(0, at);
    depth.gain.linearRampToValueAtTime(f * 0.008, at + length * 0.6);
    tremble.connect(depth);
    for (const [ratio, gain] of [[1, 1], [2, 0.16], [3, 0.05]] as const) {
      const osc = ctx.createOscillator();
      const v = ctx.createGain();
      osc.frequency.setValueAtTime(f * ratio * 0.985, at);
      osc.frequency.linearRampToValueAtTime(f * ratio, at + 0.09);
      depth.connect(osc.frequency);
      v.gain.value = gain;
      osc.connect(v).connect(g);
      osc.start(at);
      osc.stop(at + length);
    }
    tremble.start(at);
    tremble.stop(at + length);
    out(g);
    hiss('bandpass', f * 2, at, Math.min(0.25, length), volume * 0.18);
  };
  const drum = (from: number, to: number, at: number, length: number, volume: number) => {
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + length * 0.6);
    out(osc.connect(envelope(at, 0.004, length, volume)));
    osc.start(at);
    osc.stop(at + length + 0.05);
  };
  const brass = (f: number, at: number, length: number, volume: number) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    osc.type = 'sawtooth';
    osc.frequency.value = f;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(f * 1.5, at);
    filter.frequency.linearRampToValueAtTime(f * 5, at + 0.06);
    filter.frequency.linearRampToValueAtTime(f * 2, at + length);
    out(osc.connect(filter).connect(envelope(at, 0.03, length, volume)));
    osc.start(at);
    osc.stop(at + length + 0.05);
  };
  const chirp = (at: number, f: number, volume: number) => {
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(f, at);
    osc.frequency.linearRampToValueAtTime(f * 1.35, at + 0.04);
    osc.frequency.linearRampToValueAtTime(f * 0.9, at + 0.1);
    out(osc.connect(envelope(at, 0.015, 0.12, volume)));
    osc.start(at);
    osc.stop(at + 0.17);
  };
  /** A reed or pipe: shehnai, harmonium, clarinet, conch. It slides into the note and trembles. */
  const reed = (f: number, at: number, length: number, volume: number, { wave = 'sawtooth' as OscillatorType, bright = 4, shake = 0.007, slide = 0.96 } = {}) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();
    const tremble = ctx.createOscillator();
    const depth = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(f * slide, at);
    osc.frequency.linearRampToValueAtTime(f, at + Math.min(0.12, length * 0.3));
    tremble.frequency.value = 5.6;
    depth.gain.setValueAtTime(0, at);
    depth.gain.linearRampToValueAtTime(f * shake, at + length * 0.7);
    tremble.connect(depth).connect(osc.frequency);
    filter.type = 'lowpass';
    filter.frequency.value = Math.min(9000, f * bright);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(volume, at + Math.min(0.06, length * 0.3));
    g.gain.setValueAtTime(volume, at + length * 0.75);
    g.gain.linearRampToValueAtTime(0, at + length);
    out(osc.connect(filter).connect(g));
    for (const o of [osc, tremble]) {
      o.start(at);
      o.stop(at + length + 0.02);
    }
  };
  /** Rushing noise that rises and falls: wind, rain, a stream, a splash. */
  const wash = (type: BiquadFilterType, from: number, to: number, at: number, length: number, volume: number, attack = length / 2) => {
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();
    src.buffer = noise;
    src.loop = true;
    filter.type = type;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.linearRampToValueAtTime(to, at + length);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(volume, at + attack);
    g.gain.linearRampToValueAtTime(0, at + length);
    out(src.connect(filter).connect(g));
    src.start(at, random() * 0.9);
    src.stop(at + length + 0.05);
  };
  const splash = (at: number, volume: number) => wash('bandpass', 2600, 500, at, 0.5, volume, 0.02);
  /** One long call on a conch shell. */
  const conch = (at: number, length = 3.2, volume = 0.2) => {
    reed(233, at, length, volume, { bright: 3, slide: 0.8, shake: 0.004 });
    reed(466, at + 0.1, length - 0.2, volume * 0.25, { wave: 'triangle', slide: 0.8, shake: 0.004 });
  };
  /** A string of small firecrackers. */
  const crackers = (at: number, times: number, volume: number) => {
    for (let k = 0; k < times; k++) hiss('bandpass', 1400 + random() * 2600, at + k * 0.075 + random() * 0.05, 0.07, volume * (0.5 + random() * 0.5));
  };
  /** A rocket climbs, bursts and crackles down. */
  const rocket = (at: number, volume: number) => {
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(600, at);
    osc.frequency.exponentialRampToValueAtTime(2300, at + 0.8);
    out(osc.connect(envelope(at, 0.3, 0.85, volume * 0.16)));
    osc.start(at);
    osc.stop(at + 0.9);
    drum(170, 45, at + 0.9, 0.5, volume);
    hiss('lowpass', 1500, at + 0.9, 0.5, volume);
    crackers(at + 1.15, 12, volume * 0.35);
  };
  /** Two-sided hand drum: 'D' both sides, 'd' the deep side, 't' the thin side. */
  const hand = (mark: string | undefined, at: number, volume: number, tuning = 1) => {
    if (mark === 'D' || mark === 'd') drum(190 * tuning, 78 * tuning, at, 0.32, volume);
    if (mark === 'D' || mark === 't') {
      drum(460 * tuning, 330 * tuning, at, 0.1, volume * 0.45);
      hiss('bandpass', 2200 * tuning, at, 0.06, volume * 0.5);
    }
  };
  return { struck, hiss, blown, drum, brass, chirp, reed, wash, splash, conch, crackers, rocket, hand, random };
}
export type Kit = ReturnType<typeof instruments>;
export interface Player { step: number; play: (n: number, at: number) => void }

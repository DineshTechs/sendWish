/** A small music box. It composes a gentle original melody while it plays; no recordings are used. */
const SCALES = [
  [0, 2, 4, 7, 9], // major pentatonic
  [0, 2, 5, 7, 10], // suspended pentatonic
  [0, 4, 5, 7, 11], // bright, with a leading note
];
let current: { ctx: AudioContext; stop: () => void } | null = null;
export const isPlaying = () => current !== null;

export function stopMusic() {
  current?.stop();
  current = null;
}
export function playMusic(seed: string, onEnd?: () => void) {
  stopMusic();
  const ctx = new AudioContext();
  void ctx.resume();
  const master = ctx.createGain();
  master.gain.setValueAtTime(0, ctx.currentTime);
  master.gain.linearRampToValueAtTime(0.32, ctx.currentTime + 1);
  const echo = ctx.createDelay(1);
  echo.delayTime.value = 0.34;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.28;
  master.connect(ctx.destination);
  echo.connect(feedback).connect(echo);
  echo.connect(master);

  let h = 7;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const random = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296);
  const scale = SCALES[h % SCALES.length]!;
  const root = 261.63 * 2 ** ((h % 5) / 12);
  const pitch = (degree: number) => root * 2 ** (Math.floor(degree / 5) + scale[((degree % 5) + 5) % 5]! / 12);
  const note = (f: number, at: number, length: number, volume: number) => {
    // A struck bar: a clear note with two quieter, faster-fading overtones.
    for (const [ratio, gain, fade] of [[1, 1, 1], [2.01, 0.28, 0.5], [3.98, 0.1, 0.22]] as const) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.value = f * ratio;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(volume * gain, at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0004, at + length * fade);
      osc.connect(g);
      g.connect(master);
      g.connect(echo);
      osc.start(at);
      osc.stop(at + length * fade + 0.05);
    }
  };
  // A four-bar phrase that returns with small changes, so it sounds like a tune.
  const phrase = Array.from({ length: 16 }, (_, i) => (i % 4 === 0 ? [0, 2, 4, 5][(h >> (i / 2)) % 4]! : Math.floor(random() * 7) + 1));
  let beat = 0;
  let time = ctx.currentTime + 0.15;
  const schedule = () => {
    while (time < ctx.currentTime + 0.6) {
      const i = beat % 16;
      if (i % 4 === 0) note(pitch([0, 3, 2, 0][i / 4]! - 5), time, 2.6, 0.2);
      if (i % 2 === 0 || random() > 0.45) note(pitch(phrase[i]! + (random() > 0.86 ? 1 : 0)), time, 1.7, 0.24);
      time += 0.36;
      beat++;
    }
  };
  schedule();
  const timer = setInterval(schedule, 200);
  const hidden = () => {
    if (!document.hidden) return;
    stopMusic();
    onEnd?.();
  };
  document.addEventListener('visibilitychange', hidden);
  current = {
    ctx,
    stop() {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', hidden);
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
      setTimeout(() => void ctx.close(), 700);
    },
  };
}

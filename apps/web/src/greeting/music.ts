import type { SoundId } from '@sendwish/shared';
import { compose } from './sounds';

/** A card plays for about a minute and then falls silent by itself. */
const LENGTH = 60;
let current: { stop: () => void } | null = null;

export function stopMusic() {
  current?.stop();
  current = null;
}
export function playMusic(sound: SoundId, seed: string, onEnd?: () => void) {
  stopMusic();
  const ctx = new AudioContext();
  void ctx.resume();
  const { master, schedule } = compose(ctx, sound, seed);
  const tick = () => (ctx.currentTime > LENGTH ? finish() : schedule(ctx.currentTime + 0.6));
  const finish = () => {
    stopMusic();
    onEnd?.();
  };
  const hidden = () => document.hidden && finish();
  tick();
  const timer = setInterval(tick, 200);
  document.addEventListener('visibilitychange', hidden);
  current = {
    stop() {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', hidden);
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
      setTimeout(() => void ctx.close(), 700);
    },
  };
}

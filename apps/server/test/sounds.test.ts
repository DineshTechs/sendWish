import { FESTIVALS } from '@sendwish/content';
import { designSchema, SOLEMN, SOUNDS, soundsFor } from '@sendwish/shared';
import { describe, expect, it } from 'vitest';
import { compose } from '../../web/src/greeting/sounds';

/** Stands in for the browser's audio engine and, like it, refuses numbers that are not finite. */
function audio() {
  let started = 0;
  const check = (...n: number[]) => n.forEach((x) => { if (!Number.isFinite(x)) throw new TypeError('non-finite value'); });
  const param = () => ({ set value(v: number) { check(v); }, setValueAtTime: check, linearRampToValueAtTime: check, exponentialRampToValueAtTime: check });
  const node = () => {
    const n = { gain: param(), frequency: param(), delayTime: param(), type: '', buffer: null, connect: (to: unknown) => to, start: (...a: number[]) => (check(...a), started++), stop: check };
    return n;
  };
  const ctx = { currentTime: 0, sampleRate: 100, destination: node(), createGain: node, createOscillator: node, createDelay: node, createBiquadFilter: node, createBufferSource: node, createDynamicsCompressor: node, createBuffer: () => ({ getChannelData: () => new Float32Array(100) }) };
  return { ctx: ctx as unknown as BaseAudioContext, started: () => started };
}

describe('sounds on cards', () => {
  it.each(SOUNDS)('%s plays for every occasion', (sound) => {
    for (const f of FESTIVALS) {
      const a = audio();
      compose(a.ctx, sound, f.scene + f.slug).schedule(20);
      expect(a.started(), f.slug).toBeGreaterThan(15);
    }
  });
  it('suit the occasion', () => {
    for (const f of FESTIVALS) {
      const sounds = soundsFor(f.slug, f.scene);
      expect(new Set(sounds).size, f.slug).toBe(sounds.length);
      if (SOLEMN.has(f.slug)) expect(sounds).toEqual(['piano', 'flute']);
      if (f.category === 'islamic') for (const s of ['bells', 'dhol', 'celebration'] as const) expect(sounds, f.slug).not.toContain(s);
    }
    expect(soundsFor('holi', 'colours')[0]).toBe('dhol');
    expect(soundsFor('good-morning', 'teacup')[0]).toBe('birds');
    expect(soundsFor('sorry', 'bouquet')).not.toContain('celebration');
  });
  it('keep older cards on the music box', () => {
    const old = { scene: 'lights', palette: 'marigold', layout: 'spread', tone: 'dark', font: 'rozha', animation: 'rise', effect: 'none', music: true };
    expect(designSchema.parse(old)).toMatchObject({ music: true, sound: 'box' });
    expect(designSchema.safeParse({ ...old, sound: 'https://example.com/a.mp3' }).success).toBe(false);
  });
});

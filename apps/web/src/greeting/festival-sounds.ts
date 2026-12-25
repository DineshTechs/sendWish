import type { FestivalSoundId } from '@sendwish/shared';
import { BAR, BELL, GONG, GUT, STRING, WIRE, type Kit, type Partials, type Player } from './instruments';

/**
 * One sound for each kind of festival. Most are original rhythms and melodies on the instruments people know from
 * that day. The named tunes are traditional or were published before 1931 by people who died more than 70 years ago:
 * Jingle Bells (Pierpont, 1857), Silent Night (Gruber, 1818), Auld Lang Syne (traditional), the birthday tune
 * (Hill, 1893), Brahms's lullaby (1868), Pomp and Circumstance No. 1 (Elgar, 1901), Ode to Joy (Beethoven, 1824) and
 * For He's a Jolly Good Fellow (traditional). Calls to prayer, scripture and national anthems are left out on purpose.
 */
const TUNES = {
  // semitones above the key note : beats
  jingle: '4:1 4:1 4:2 4:1 4:1 4:2 4:1 7:1 0:1.5 2:.5 4:4 5:1 5:1 5:1.5 5:.5 5:1 4:1 4:1 4:.5 4:.5 4:1 2:1 2:1 4:1 2:2 7:2 4:1 4:1 4:2 4:1 4:1 4:2 4:1 7:1 0:1.5 2:.5 4:4 5:1 5:1 5:1.5 5:.5 5:1 4:1 4:1 4:.5 4:.5 7:1 7:1 5:1 2:1 0:4',
  silent: '7:1.5 9:.5 7:1 4:3 7:1.5 9:.5 7:1 4:3 14:2 14:1 11:3 12:2 12:1 7:3 9:2 9:1 12:1.5 11:.5 9:1 7:1.5 9:.5 7:1 4:3 9:2 9:1 12:1.5 11:.5 9:1 7:1.5 9:.5 7:1 4:3 14:2 14:1 17:1.5 14:.5 11:1 12:3 16:3 12:1.5 7:.5 4:1 7:1.5 5:.5 2:1 0:6',
  auld: '-5:1 0:1.5 0:.5 0:1 4:1 2:1.5 0:.5 2:1 4:1 0:1.5 0:.5 4:1 7:1 9:3 9:1 7:1.5 4:.5 4:1 0:1 2:1.5 0:.5 2:1 4:1 0:1.5 -3:.5 -3:1 -5:1 0:3 9:1 7:1.5 4:.5 4:1 0:1 2:1.5 0:.5 2:1 9:1 7:1.5 4:.5 4:1 7:1 9:3 12:1 7:1.5 4:.5 4:1 0:1 2:1.5 0:.5 2:1 4:1 0:1.5 -3:.5 -3:1 -5:1 0:3',
  birthday: '-5:.75 -5:.25 -3:1 -5:1 0:1 -1:2 -5:.75 -5:.25 -3:1 -5:1 2:1 0:2 -5:.75 -5:.25 7:1 4:1 0:1 -1:1 -3:2 5:.75 5:.25 4:1 0:1 2:1 0:3',
  lullaby: '4:.5 4:.5 7:2 4:.5 4:.5 7:2 4:.5 7:.5 12:1 11:1.5 9:.5 9:1 7:1 2:.5 4:.5 5:1 2:1 2:.5 4:.5 5:2 2:.5 5:.5 11:.5 9:.5 7:1 11:1 12:2 0:.5 0:.5 12:2 9:.5 5:.5 7:2 4:.5 0:.5 5:1 7:1 9:1 7:2 0:.5 0:.5 12:2 9:.5 5:.5 7:2 4:.5 0:.5 5:1 4:1 2:1 0:2',
  pomp: '12:2 11:.5 12:.5 14:1 9:2 7:2 5:2 4:.5 5:.5 7:1 2:4',
  jolly: '0:.5 4:1 4:.5 4:.5 2:.5 4:.5 5:1.5 4:1 4:.5 2:1 2:.5 2:.5 0:.5 2:.5 4:1.5 0:1 0:.5 4:1 4:.5 4:.5 2:.5 4:.5 5:1.5 9:1 9:.5 7:.5 7:.5 7:.5 5:1 2:.5 0:2.5',
  joy: '4:1 4:1 5:1 7:1 7:1 5:1 4:1 2:1 0:1 0:1 2:1 4:1 4:1.5 2:.5 2:2 4:1 4:1 5:1 7:1 7:1 5:1 4:1 2:1 0:1 0:1 2:1 4:1 2:1.5 0:.5 0:2',
};
const BRIGHT = [0, 2, 4, 7, 9];
const DEVOTION = [0, 2, 4, 7, 11];
const MINOR5 = [0, 3, 5, 7, 10];
const HIJAZ = [0, 1, 4, 5, 7, 8, 10];

export function festivalPlayers(kit: Kit): Record<FestivalSoundId, Player> {
  const { struck, hiss, blown, drum, brass, reed, wash, splash, conch, crackers, rocket, hand, random } = kit;
  /** Two phrases that wander step by step and always come home, played as A A B A. */
  const line = (scale: number[], base: number) => {
    const walk = (from: number) => {
      let k = from;
      const steps = Array.from({ length: 16 }, () => {
        const now = k;
        k += [-2, -1, -1, 1, 1, 2][Math.floor(random() * 6)]!;
        if (k > 8) k -= 3;
        if (k < -1) k += 3;
        return now;
      });
      return [...steps.slice(0, 14), 1, 0];
    };
    const a = walk(2);
    const b = walk(5);
    return (n: number) => {
      const d = (Math.floor(n / 16) % 4 === 2 ? b : a)[n % 16]!;
      return base * 2 ** (Math.floor(d / scale.length) + scale[((d % scale.length) + scale.length) % scale.length]! / 12);
    };
  };
  /** Plays a written tune. `parts` is how many steps make one beat. */
  const tune = (notes: string, base: number, parts: number, step: number, play: (f: number, at: number, length: number) => void) => {
    const at = new Map<number, [number, number]>();
    let place = 0;
    for (const note of notes.split(' ')) {
      const [tone, beats] = note.split(':').map(Number) as [number, number];
      at.set(Math.round(place * parts), [base * 2 ** (tone / 12), beats * parts * step]);
      place += beats;
    }
    const total = Math.round((place + 1) * parts);
    return (n: number, time: number) => {
      const note = at.get(n % total);
      if (note) play(note[0], time, note[1]);
    };
  };
  const on = (pattern: string, n: number) => pattern[n % pattern.length] !== '.';
  const plucked = (scale: number[], base: number, body: Partials, step: number, pattern: string, ring = 1.8, drone = 0.1): Player => {
    const note = line(scale, base);
    return { step, play: (n, at) => {
      if (n % 8 === 0) struck(body, base / 2, at, ring * 1.8, drone);
      if (on(pattern, n)) struck(body, note(n), at, ring, n % 4 === 0 ? 0.24 : 0.18);
      else if (random() > 0.85) struck(body, note(n) * 2, at, ring * 0.6, 0.07);
    } };
  };
  const handBell = (at: number, volume: number) => struck(BELL, 1480, at, 0.7, volume);

  const diwali = line(BRIGHT, 523);
  const holi = line(BRIGHT, 587);
  const garba = line([0, 2, 4, 5, 7, 9, 10], 440);
  const bansuri = line(BRIGHT, 440);
  const shehnai = line([0, 2, 4, 5, 7, 9, 11], 392);
  const santoor = line(BRIGHT, 466);
  const nada = line(BRIGHT, 370);
  const pepa = line(MINOR5, 440);
  const tumbi = line(BRIGHT, 554);
  const kites = line(BRIGHT, 523);
  const harmonium = line([0, 2, 4, 5, 7, 9, 10], 311);
  const ektara = line(BRIGHT, 330);
  const rainFlute = line([0, 2, 5, 7, 9], 440);
  const riverFlute = line(DEVOTION, 392);
  const bugle = line([0, 4, 7], 349);
  const oud = line(HIJAZ, 220);
  const lateOud = line(HIJAZ, 196);
  const clarinet = line(HIJAZ, 370);
  const xylophone = line(BRIGHT, 523);
  const gong = line([0, 1.2, 2.7, 6.7, 7.9], 330);
  const love = line(BRIGHT, 330);
  const organ = line([0, 2, 3, 5, 7, 8, 11], 220);
  const spanish = line([0, 2, 4, 5, 7, 9, 11], 262);
  const trumpet = line([0, 2, 4, 5, 7, 9, 11], 392);
  const whistle = line(BRIGHT, 587);
  const pipe = line([0, 2, 4, 5, 7, 9, 10], 466);

  const jingle = tune(TUNES.jingle, 523, 4, 0.085, (f, at) => struck(BAR, f, at, 0.9, 0.26));
  const silent = tune(TUNES.silent, 392, 2, 0.34, (f, at, l) => { struck(BAR, f, at, l + 1, 0.22); struck(BELL, f * 2, at, l, 0.04); });
  const auld = tune(TUNES.auld, 392, 2, 0.27, (f, at, l) => { struck(STRING, f, at, l + 0.8, 0.22); reed(f, at, l, 0.06, { wave: 'triangle' }); });
  const birthday = tune(TUNES.birthday, 392, 4, 0.12, (f, at, l) => { struck(BAR, f * 2, at, 1.1, 0.2); struck(STRING, f, at, l + 0.5, 0.2); });
  const lullaby = tune(TUNES.lullaby, 349, 2, 0.36, (f, at, l) => struck(BAR, f * 2, at, l + 1.2, 0.2));
  const pomp = tune(TUNES.pomp, 262, 2, 0.31, (f, at, l) => { brass(f, at, l * 1.5, 0.2); brass(f / 2, at, l * 1.5, 0.12); });
  const jolly = tune(TUNES.jolly, 349, 2, 0.21, (f, at, l) => brass(f, at, Math.max(0.35, l * 1.3), 0.2));
  const joy = tune(TUNES.joy, 349, 2, 0.24, (f, at, l) => { reed(f, at, l * 0.97, 0.13, { bright: 3, slide: 0.99 }); struck(STRING, f / 2, at, l + 0.5, 0.12); });

  return {
    // ---------- India ----------
    diwali: { step: 0.24, play: (n, at) => {
      if (n % 2 === 0 || random() > 0.6) struck(WIRE, diwali(n), at, 1.3, 0.16);
      if (n % 8 === 0) struck(BELL, 523, at, 3, 0.16);
      if (n % 32 < 12) handBell(at, 0.05);
      if (n % 32 === 18) rocket(at, 0.42);
      if (n % 32 === 8) crackers(at, 14, 0.24);
    } },
    holi: { step: 0.145, play: (n, at) => {
      hand('D.tdt.D.Dtt.d.tt'[n % 16], at, 0.55);
      if (n % 2 === 0 && n % 64 > 15) reed(holi(n / 2), at, 0.27, 0.09);
      if (n % 32 === 14 || n % 32 === 30) splash(at, 0.4);
      if (n % 4 === 2) hiss('highpass', 6500, at, 0.05, 0.1);
    } },
    garba: { step: 0.16, play: (n, at) => {
      // Six quick steps, with the sticks meeting on the first and fourth.
      hand('D.td.t'[n % 6], at, 0.5, 1.1);
      if (n % 3 === 0) { struck(BAR, 1750, at, 0.09, 0.2); hiss('bandpass', 3600, at, 0.03, 0.35); }
      if (n % 6 !== 5 && (n % 3 !== 1 || random() > 0.5)) reed(garba(n), at, 0.2, 0.09, { bright: 5 });
    } },
    dhak: { step: 0.15, play: (n, at) => {
      if (on('x..x..x.x.xxx.x.', n)) { drum(240, 120, at, 0.16, n % 8 === 0 ? 0.6 : 0.4); hiss('bandpass', 1700, at, 0.05, 0.3); }
      if (n % 4 === 0) struck(GONG, 930, at, 0.45, 0.14);
      if (n % 64 === 0) conch(at, 4, 0.2);
    } },
    nagada: { step: 0.17, play: (n, at) => {
      if (on('x...x.x.x...xxxx', n)) { drum(130, 60, at, 0.5, n % 8 === 0 ? 0.75 : 0.5); hiss('lowpass', 900, at, 0.12, 0.45); }
      if (n % 64 === 32) brass(233, at, 1.2, 0.2);
      if (n % 64 === 40) brass(349, at, 2.2, 0.22);
    } },
    tasha: { step: 0.125, play: (n, at) => {
      if (on('x.....x...x.....', n)) drum(120, 55, at, 0.4, 0.7);
      hiss('bandpass', 2700, at, 0.05, on('x..x..x.x..x..xx', n) ? 0.5 : 0.18);
      drum(560, 480, at, 0.05, 0.12);
      if (n % 8 === 4) hiss('highpass', 5000, at, 0.35, 0.16);
      if (n % 128 === 64) for (let k = 0; k < 10; k++) handBell(at + k * 0.2, 0.05);
    } },
    bansuri: { step: 0.42, play: (n, at) => {
      if (n % 8 === 0) for (const f of [110, 165, 220]) blown(f, at, 3.5, 0.05);
      if (n % 4 === 0) blown(bansuri(n), at, 0.95, 0.27);
      else if (n % 2 === 0 || random() > 0.55) blown(bansuri(n), at, n % 4 === 2 ? 0.8 : 0.4, 0.21);
      if (on('x..x.x..', n)) for (let k = 0; k < 4; k++) struck(BAR, 3100 + k * 170, at + k * 0.035, 0.18, 0.025);
    } },
    damru: { step: 0.19, play: (n, at) => {
      // The little drum rattles, slows down, and the great shell answers.
      if (n % 16 < 10) for (const k of [0, 0.095]) drum(n % 2 ? 620 : 520, 400, at + k, 0.08, 0.32);
      if (n % 32 === 0) for (const f of [69, 138, 207]) blown(f, at, 5.8, 0.09);
      if (n % 64 === 16) conch(at, 4.2, 0.2);
      if (n % 16 === 12) struck(BELL, 392, at, 3.5, 0.22);
    } },
    aarti: { step: 0.2, play: (n, at) => {
      if (n % 64 < 56) handBell(at, n % 2 === 0 ? 0.075 : 0.045);
      if (n % 4 === 0) struck(GONG, 700, at, 0.6, 0.12);
      if (n % 16 === 0) struck(BELL, 330, at, 3.6, 0.24);
      if (n % 64 === 0) conch(at, 4.4, 0.18);
      hand('D..t..D.t.D.t...'[n % 16], at, 0.22);
    } },
    shehnai: { step: 0.23, play: (n, at) => {
      if (n % 16 === 0) for (const f of [196, 294]) reed(f, at, 3.7, 0.035, { shake: 0 });
      if (n % 2 === 0 || random() > 0.6) reed(shehnai(n), at, n % 4 === 0 ? 0.52 : 0.3, 0.16, { bright: 5, slide: 0.94, shake: 0.012 });
      hand('D.t.d.tt'[n % 8], at, 0.32);
    } },
    santoor: { step: 0.2, play: (n, at) => {
      if (n % 2 === 0 || random() > 0.5) for (const k of n % 8 === 6 ? [0, 0.065, 0.13] : [0]) struck(WIRE, santoor(n), at + k, 1.2, 0.15);
      if (n % 16 === 0) struck(WIRE, 116.5, at, 3, 0.13);
      hand('D..tt.d.t..tt.dt'[n % 16], at, 0.3, 1.25);
    } },
    nadaswaram: { step: 0.19, play: (n, at) => {
      if (n % 16 === 0) reed(185, at, 3.1, 0.05, { shake: 0 });
      if (n % 2 === 0 || random() > 0.55) reed(nada(n), at, n % 4 === 0 ? 0.42 : 0.25, 0.16, { bright: 7, slide: 0.93, shake: 0.016 });
      hand('D.ttd.tD.td.ttdt'[n % 16], at, 0.4, 1.15);
      if (n % 4 === 0) struck(BAR, 2600, at, 0.35, 0.07);
    } },
    chenda: { step: 0.135, play: (n, at) => {
      // The beat grows fuller every four bars, as the drummers join in.
      const crowd = Math.floor(n / 32) % 4;
      if (on('x..x..x.x..xx.x.', n) || (crowd > 1 && random() > 0.35)) { drum(380, 250, at, 0.12, 0.4); hiss('bandpass', 2000, at, 0.05, 0.4); }
      if (n % 8 === 0) drum(150, 75, at, 0.35, 0.5);
      if (n % 4 === 0) hiss('highpass', 5200, at, 0.3, 0.1 + crowd * 0.04);
      if (n % 64 === 48) reed(262, at, 2, 0.13, { bright: 4 });
    } },
    bihu: { step: 0.13, play: (n, at) => {
      hand('D.tD.tt.D.tDtttt'[n % 16], at, 0.5, 1.2);
      if (n % 2 === 0 && n % 32 < 26) reed(pepa(n / 2), at, 0.24, 0.12, { wave: 'square', bright: 4, slide: 0.88, shake: 0.02 });
      if (n % 4 === 0) hiss('bandpass', 1500, at, 0.05, 0.3);
    } },
    bhangra: { step: 0.15, play: (n, at) => {
      hand('D..tD.tdD..tD.t.'[n % 16], at, 0.6, 0.95);
      if (n % 2 === 0 || on('...x...x', n)) struck(WIRE, tumbi(n % 8), at, 0.28, 0.14);
      if (n % 8 === 4) hiss('bandpass', 1300, at, 0.1, 0.35);
    } },
    kites: { step: 0.21, play: (n, at) => {
      if (n % 16 === 0) wash('bandpass', 500, 1100, at, 3.4, 0.3);
      if (n % 2 === 0 || random() > 0.7) blown(kites(n), at, 0.4, 0.17);
      hand('D..t..Dt'[n % 8], at, 0.38);
    } },
    kirtan: { step: 0.24, play: (n, at) => {
      if (n % 16 === 0) for (const f of [155.6, 233.1]) reed(f, at, 3.86, 0.06, { shake: 0, slide: 1, bright: 3 });
      if (n % 2 === 0) for (const k of [1, 2]) reed(harmonium(n), at, n % 4 === 0 ? 0.5 : 0.46, 0.1 / k, { shake: 0, slide: 1, bright: 4 });
      hand('D..td.t.D.ttd.t.'[n % 16], at, 0.3, 1.2);
      if (n % 4 === 0) struck(BAR, 2350, at, 0.5, 0.05);
    } },
    veena: plucked(DEVOTION, 294, WIRE, 0.3, 'x.xxx.x.', 2.4, 0.16),
    ektara: { step: 0.18, play: (n, at) => {
      if (n % 2 === 0) struck(WIRE, 165, at, 0.7, 0.14);
      if (n % 2 === 0 && n % 32 < 28) blown(ektara(n / 2) * 2, at, 0.34, 0.16);
      hand('D.t.tdt.'[n % 8], at, 0.36, 1.1);
    } },
    monsoon: { step: 0.4, play: (n, at) => {
      if (n % 6 === 0) wash('highpass', 2600, 2900, at, 3.8, 0.1);
      if (random() > 0.4) struck(BAR, 1500 + random() * 1800, at + random() * 0.3, 0.12, 0.035);
      if (n % 32 === 9) wash('lowpass', 130, 70, at, 3, 0.5, 0.4);
      if (n % 4 === 0 || (n % 2 === 0 && random() > 0.3)) blown(rainFlute(n), at, 0.8, 0.22);
      if (n % 4 === 2) for (let k = 0; k < 3; k++) struck(BAR, 2900 + k * 200, at + k * 0.05, 0.25, 0.03);
    } },
    river: { step: 0.45, play: (n, at) => {
      if (n % 6 === 0) wash('bandpass', 700, 950, at, 4.4, 0.2);
      if (random() > 0.55) drum(500 + random() * 500, 900 + random() * 500, at + random() * 0.3, 0.09, 0.05);
      if (n % 8 === 0) for (const f of [98, 147, 196]) blown(f, at, 3.8, 0.05);
      if (n % 4 === 0 || (n % 2 === 0 && random() > 0.3)) blown(riverFlute(n), at, 0.95, 0.24);
      if (n % 16 === 12) struck(BELL, 784, at, 2.5, 0.07);
    } },
    march: { step: 0.14, play: (n, at) => {
      if (n % 8 === 0) drum(115, 55, at, 0.32, 0.6);
      if (on('x.xxx.x.x.xxxxxx', n)) hiss('bandpass', 1900, at, 0.07, n % 8 === 4 ? 0.5 : 0.26);
      if (n % 4 === 0 && n % 64 < 56) brass(bugle(n / 4), at, n % 16 === 12 ? 0.9 : 0.5, 0.22);
      if (n % 32 === 0) hiss('highpass', 5000, at, 0.6, 0.18);
    } },

    // ---------- Faith and new year around the world ----------
    daf: { step: 0.17, play: (n, at) => {
      if (on('x.....x.....', n)) drum(140, 85, at, 0.35, 0.5);
      if (on('...x.x..x.xx', n)) hiss('bandpass', 1500, at, 0.08, 0.28);
      if (n % 3 === 0) hiss('highpass', 6500, at, 0.05, 0.07);
      if (n % 12 === 0) struck(GUT, 110, at, 1.6, 0.18);
      if (n % 2 === 0 || random() > 0.6) struck(GUT, oud(n), at, 0.8, 0.24);
    } },
    oud: { step: 0.42, play: (n, at) => {
      if (n % 8 === 0) for (const f of [98, 147]) struck(GUT, f, at, 3.4, 0.16);
      if (n % 2 === 0 || random() > 0.6) struck(GUT, lateOud(n), at, 1.9, 0.24);
      if (n % 16 === 8) blown(196, at, 3.2, 0.06);
    } },
    sleigh: { step: 0.085, play: (n, at) => {
      if (n % 4 === 0) for (const f of [6800, 8200]) hiss('bandpass', f, at, 0.1, n % 8 === 0 ? 0.32 : 0.2);
      if (n % 8 === 0) struck(STRING, n % 16 === 0 ? 131 : 196, at, 0.6, 0.12);
      jingle(n, at);
    } },
    carol: { step: 0.34, play: (n, at) => {
      if (n % 6 === 0) for (const f of [98, 147, 196]) blown(f, at, 2.2, 0.05);
      silent(n, at);
    } },
    church: { step: 0.44, play: (n, at) => {
      // Bells rung in turn, in an order that slowly changes.
      const ring = [12, 11, 9, 7, 5, 4, 2, 0];
      const row = Math.floor(n / 8);
      const i = n % 8;
      const place = row % 2 === 0 ? i : i ^ 1;
      struck(BELL, 294 * 2 ** (ring[(place + (row % 3)) % 8]! / 12), at, 2.8, 0.18);
      if (i === 0) struck(BELL, 147, at, 5, 0.2);
    } },
    midnight: { step: 0.27, play: (n, at) => {
      if (n < 24) {
        if (n % 6 === 0) struck(BELL, 196, at, 4.5, 0.4);
        return;
      }
      const m = n - 24;
      auld(m, at);
      if (m % 24 === 12) rocket(at, 0.35);
      if (m % 24 === 20) crackers(at, 10, 0.16);
    } },
    bowls: { step: 0.75, play: (n, at) => {
      if (n % 6 === 0) struck(BELL, [196, 220, 262, 175][Math.floor(n / 6) % 4]!, at, 7, 0.34);
      if (n % 6 === 3) struck(BAR, [588, 660, 784][Math.floor(n / 6) % 3]!, at, 4, 0.08);
      if (n % 8 === 0) for (const f of [65.4, 98, 130.8]) blown(f, at, 6.2, 0.06);
    } },
    klezmer: { step: 0.17, play: (n, at) => {
      if (n % 4 === 0) struck(GUT, n % 8 === 0 ? 92.5 : 138.6, at, 0.4, 0.3);
      if (n % 4 === 2) { struck(GUT, 370, at, 0.18, 0.12); struck(GUT, 466, at, 0.18, 0.12); hiss('highpass', 6000, at, 0.05, 0.12); }
      if (n % 2 === 0 || random() > 0.65) reed(clarinet(n), at, n % 4 === 0 ? 0.32 : 0.18, 0.14, { wave: 'square', bright: 3.5, slide: 0.92, shake: 0.014 });
    } },
    harp: plucked([0, 2, 4, 7, 9], 349, GUT, 0.27, 'x.xxx.xx', 2.6, 0.2),
    santur: plucked([0, 2, 3, 5, 7, 8, 10], 370, WIRE, 0.2, 'xxx.xxxx', 1.3, 0.16),
    lion: { step: 0.15, play: (n, at) => {
      if (on('x.xxx.x.x.xxxxxx', n)) { drum(160, 75, at, 0.28, n % 8 === 0 ? 0.65 : 0.42); hiss('bandpass', 1200, at, 0.05, 0.25); }
      if (n % 4 === 0) hiss('highpass', 4200, at, 0.32, 0.26);
      if (n % 16 === 0) struck(GONG, 233, at, 2, 0.24);
      if (n % 64 === 40) crackers(at, 30, 0.34);
    } },
    guzheng: plucked(BRIGHT, 294, WIRE, 0.29, 'x.x.xxx.', 2, 0.14),
    gayageum: plucked([0, 2, 5, 7, 9], 233, GUT, 0.33, 'x..xx.x.', 1.7, 0.18),
    koto: plucked([0, 1, 5, 7, 8], 294, STRING, 0.33, 'x.xx..x.', 2, 0.14),
    songkran: { step: 0.17, play: (n, at) => {
      if (n % 2 === 0 || random() > 0.4) for (const k of [1, 2]) struck(BAR, xylophone(n) * k, at, 0.35, 0.2 / k);
      if (n % 8 === 0) struck(GONG, 196, at, 1.4, 0.16);
      if (n % 32 === 12 || n % 32 === 26) splash(at, 0.42);
      if (n % 8 === 4) drum(260, 150, at, 0.16, 0.3);
    } },
    gamelan: { step: 0.22, play: (n, at) => {
      struck(GONG, gong(n) * 2, at, 0.6, n % 2 === 0 ? 0.12 : 0.07);
      if (n % 4 === 0) struck(GONG, gong(n), at, 1.6, 0.18);
      if (n % 16 === 0) struck(GONG, 82, at, 4.5, 0.4);
      if (n % 16 === 8) struck(GONG, 123, at, 3, 0.25);
    } },

    // ---------- Other days ----------
    birthday: { step: 0.12, play: (n, at) => {
      birthday(n, at);
      if (n % 4 === 0) hiss('highpass', 7000, at, 0.04, 0.1);
      if (n % 108 === 104) crackers(at, 6, 0.14);
    } },
    love: { step: 0.4, play: (n, at) => {
      if (n % 2 === 0) for (const k of [0, 0.22]) { drum(95, 50, at + k, 0.2, k ? 0.28 : 0.42); hiss('lowpass', 260, at + k, 0.1, 0.2); }
      if (n % 4 === 0) struck(STRING, [82.4, 110, 123.5, 82.4][Math.floor(n / 4) % 4]! * 2, at, 3, 0.16);
      if (n % 2 === 0 || random() > 0.6) struck(STRING, love(n) * 2, at, 2.4, 0.17);
    } },
    lullaby: { step: 0.36, play: (n, at) => {
      lullaby(n, at);
      if (n % 6 === 1) struck(BAR, 174.6, at, 2.4, 0.14);
    } },
    graduation: { step: 0.31, play: (n, at) => {
      pomp(n, at);
      if (n % 4 === 0) drum(120, 60, at, 0.3, 0.35);
      if (on('..x.x.xx', n)) hiss('bandpass', 1900, at, 0.08, 0.16);
    } },
    applause: { step: 0.16, play: (n, at) => {
      const call = n % 96;
      if (call === 0 || call === 2 || call === 4) for (const f of [349, 440, 523]) brass(f, at, 0.28, 0.13);
      if (call === 6) for (const f of [440, 523, 698]) brass(f, at, 1.6, 0.14);
      if (call >= 10) for (let k = 0; k < 4; k++) hiss('bandpass', 900 + random() * 1500, at + random() * 0.16, 0.045, 0.55 * (1 - Math.abs(call - 45) / 60));
      if (call > 16 && call < 76 && n % 2 === 0) struck(BAR, trumpet(n / 2), at, 0.9, 0.12);
    } },
    jolly: { step: 0.21, play: (n, at) => {
      jolly(n, at);
      if (n % 3 === 1) struck(GUT, n % 6 === 1 ? 87.3 * 2 : 131, at, 0.4, 0.26);
      if (n % 6 === 4) hiss('bandpass', 1500, at, 0.08, 0.3);
    } },
    spooky: { step: 0.36, play: (n, at) => {
      if (n % 10 === 0) wash('bandpass', 350, 800, at, 4.2, 0.4);
      if (n % 2 === 0) for (const k of [0.5, 1]) reed(organ(n / 2), at, 0.68, 0.09, { wave: 'square', bright: 3 * k, slide: 1, shake: 0.02 });
      if (n % 24 === 7) { reed(500, at, 0.7, 0.1, { wave: 'sine', slide: 0.6, shake: 0.03 }); reed(420, at + 0.8, 1, 0.08, { wave: 'sine', slide: 1.2, shake: 0.03 }); }
      if (n % 32 === 0) struck(BELL, 131, at, 5, 0.3);
      if (n % 24 === 20) for (const k of [0, 0.17, 0.34]) struck(BAR, 900 + k * 500, at + k, 0.12, 0.1);
    } },
    bonfire: { step: 0.2, play: (n, at) => {
      if (n % 12 === 0) wash('lowpass', 500, 420, at, 3.6, 0.35);
      if (random() > 0.35) hiss('bandpass', 1500 + random() * 3500, at + random() * 0.2, 0.03, 0.12 + random() * 0.25);
      if (n % 26 === 6) rocket(at, 0.45);
      if (n % 26 === 18) crackers(at, 12, 0.24);
    } },
    guitar: { step: 0.21, play: (n, at) => {
      const root = [131, 175, 196, 131][Math.floor(n / 16) % 4]!;
      if (n % 8 === 0) struck(GUT, root, at, 2, 0.26);
      if (n % 2 === 1) struck(GUT, root * [2, 2.5, 3, 2.5][((n - 1) / 2) % 4]!, at, 1.1, 0.11);
      if (n % 2 === 0) struck(GUT, spanish(n / 2) * 2, at, 1.3, 0.2);
    } },
    samba: { step: 0.125, play: (n, at) => {
      if (n % 8 === 4) drum(110, 58, at, 0.4, 0.75);
      if (n % 8 === 0) drum(140, 90, at, 0.2, 0.4);
      hiss('highpass', 6000, at, 0.05, n % 4 === 0 || n % 4 === 3 ? 0.24 : 0.12);
      if (on('x.x.xx.x.x.xx.x.', n)) struck(BAR, n % 16 < 8 ? 880 : 1175, at, 0.16, 0.15);
      if (on('x..x..x...x..x..', n)) hiss('bandpass', 1800, at, 0.08, 0.34);
      if (n % 64 === 60) reed(2300, at, 0.45, 0.06, { wave: 'sine', shake: 0.03 });
    } },
    mariachi: { step: 0.17, play: (n, at) => {
      if (n % 6 === 0) struck(GUT, n % 24 < 12 ? 98 : 147, at, 0.7, 0.36);
      if (n % 6 === 2 || n % 6 === 4) for (const f of [294, 370, 440]) struck(GUT, f, at, 0.25, 0.1);
      if (n % 48 < 40 && (n % 3 === 0 || random() > 0.75)) for (const k of [1, 1.26]) brass(trumpet(n) * k, at, n % 6 === 0 ? 0.45 : 0.24, 0.12);
    } },
    whistle: { step: 0.125, play: (n, at) => {
      if (n % 6 !== 5 || random() > 0.4) reed(whistle(n), at, 0.13, 0.17, { wave: 'triangle', bright: 6, slide: 0.98 });
      if (n % 3 === 0) { drum(150, 95, at, 0.18, n % 6 === 0 ? 0.45 : 0.28); hiss('bandpass', 700, at, 0.05, 0.2); }
      if (n % 12 === 0) struck(GUT, n % 24 === 0 ? 147 : 196, at, 1, 0.2);
    } },
    bagpipe: { step: 0.24, play: (n, at) => {
      if (n % 16 === 0) for (const f of [116.5, 233, 349.5]) reed(f, at, 3.95, 0.045, { shake: 0, slide: 1 });
      if (n % 2 === 0 || random() > 0.6) reed(pipe(n), at, n % 2 === 0 && random() > 0.3 ? 0.46 : 0.24, 0.12, { bright: 7, slide: 1.12, shake: 0 });
      if (on('x.xxx.x.', n)) hiss('bandpass', 1800, at, 0.06, 0.14);
    } },
    djembe: { step: 0.15, play: (n, at) => {
      if (on('x...x...x.....x.', n)) drum(135, 65, at, 0.4, 0.65);
      if (on('..xx..x...xx..x.', n)) { drum(420, 300, at, 0.12, 0.35); hiss('bandpass', 1600, at, 0.05, 0.3); }
      if (on('x.x.xx.x.x.x', n)) struck(BAR, 1245, at, 0.14, 0.09);
      if (n % 2 === 0 && n % 64 > 31) struck(BAR, xylophone(n / 2) / 2, at, 0.6, 0.2);
    } },
    joy: { step: 0.24, play: (n, at) => joy(n, at) },
  };
}

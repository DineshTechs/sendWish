import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  ScheduleBox,
  countShare,
  shareText
} from "./chunk-GJKZ2W2A.js";
import {
  shareLinks,
  shareMessage
} from "./chunk-XC7366O5.js";
import {
  getPalette
} from "./chunk-TSNBZFDV.js";
import {
  Button,
  Check,
  Copy,
  FileText,
  GENERAL_SOUNDS,
  ImageDown,
  Mail,
  MessageCircle,
  MessageSquareText,
  Printer,
  QrCode,
  Send,
  Share2,
  __toESM,
  cn,
  copyText,
  pauseGoogle,
  require_jsx_runtime,
  require_react,
  toast,
  useSite,
  useT
} from "./chunk-ZILCCBIF.js";

// apps/web/dist/server/assets/share-panel-DWmZpXPI.js
var import_react = __toESM(require_react(), 1), import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
var BAR = [
  [
    1,
    1,
    1
  ],
  [
    2.01,
    0.28,
    0.5
  ],
  [
    3.98,
    0.1,
    0.22
  ]
], STRING = [
  [
    1,
    1,
    1
  ],
  [
    2,
    0.45,
    0.7
  ],
  [
    3,
    0.2,
    0.5
  ],
  [
    4,
    0.1,
    0.35
  ],
  [
    5,
    0.05,
    0.25
  ]
], BELL = [
  [
    0.5,
    0.35,
    1
  ],
  [
    1,
    1,
    0.8
  ],
  [
    1.19,
    0.5,
    0.6
  ],
  [
    1.5,
    0.3,
    0.5
  ],
  [
    2,
    0.45,
    0.45
  ],
  [
    2.74,
    0.25,
    0.3
  ],
  [
    4.07,
    0.12,
    0.18
  ]
], WIRE = [
  [
    1,
    1,
    1
  ],
  [
    2,
    0.7,
    0.8
  ],
  [
    3,
    0.55,
    0.7
  ],
  [
    4,
    0.35,
    0.6
  ],
  [
    5.02,
    0.28,
    0.5
  ],
  [
    7.03,
    0.14,
    0.35
  ]
], GUT = [
  [
    1,
    1,
    1
  ],
  [
    2,
    0.35,
    0.5
  ],
  [
    3,
    0.12,
    0.3
  ]
], GONG = [
  [
    1,
    1,
    1
  ],
  [
    1.48,
    0.6,
    0.8
  ],
  [
    2.09,
    0.45,
    0.6
  ],
  [
    2.56,
    0.3,
    0.5
  ],
  [
    3.4,
    0.2,
    0.3
  ]
];
function instruments(ctx, master, echo, random) {
  let out = (g) => (g.connect(master), g.connect(echo)), envelope = (at, attack, length, volume) => {
    let g = ctx.createGain();
    return g.gain.setValueAtTime(0, at), g.gain.linearRampToValueAtTime(volume, at + attack), g.gain.exponentialRampToValueAtTime(4e-4, at + length), g;
  }, struck = (partials, f, at, length, volume) => {
    for (let [ratio, gain, fade] of partials) {
      let osc = ctx.createOscillator(), g = envelope(at, 0.012, length * fade, volume * gain);
      osc.frequency.value = f * ratio, out(osc.connect(g)), osc.start(at), osc.stop(at + length * fade + 0.05);
    }
  }, noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  noise.getChannelData(0).forEach((_, i, d) => d[i] = random() * 2 - 1);
  let hiss = (type, f, at, length, volume) => {
    let src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    src.buffer = noise, filter.type = type, filter.frequency.value = f, out(src.connect(filter).connect(envelope(at, 4e-3, length, volume))), src.start(at, random() * 0.5), src.stop(at + length + 0.05);
  }, blown = (f, at, length, volume) => {
    let g = ctx.createGain();
    g.gain.setValueAtTime(0, at), g.gain.linearRampToValueAtTime(volume, at + 0.12), g.gain.setValueAtTime(volume, at + length * 0.7), g.gain.linearRampToValueAtTime(0, at + length);
    let tremble = ctx.createOscillator(), depth = ctx.createGain();
    tremble.frequency.value = 5.2, depth.gain.setValueAtTime(0, at), depth.gain.linearRampToValueAtTime(f * 8e-3, at + length * 0.6), tremble.connect(depth);
    for (let [ratio, gain] of [
      [1, 1],
      [2, 0.16],
      [3, 0.05]
    ]) {
      let osc = ctx.createOscillator(), v = ctx.createGain();
      osc.frequency.setValueAtTime(f * ratio * 0.985, at), osc.frequency.linearRampToValueAtTime(f * ratio, at + 0.09), depth.connect(osc.frequency), v.gain.value = gain, osc.connect(v).connect(g), osc.start(at), osc.stop(at + length);
    }
    tremble.start(at), tremble.stop(at + length), out(g), hiss("bandpass", f * 2, at, Math.min(0.25, length), volume * 0.18);
  }, drum = (from, to, at, length, volume) => {
    let osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(from, at), osc.frequency.exponentialRampToValueAtTime(to, at + length * 0.6), out(osc.connect(envelope(at, 4e-3, length, volume))), osc.start(at), osc.stop(at + length + 0.05);
  }, brass = (f, at, length, volume) => {
    let osc = ctx.createOscillator(), filter = ctx.createBiquadFilter();
    osc.type = "sawtooth", osc.frequency.value = f, filter.type = "lowpass", filter.frequency.setValueAtTime(f * 1.5, at), filter.frequency.linearRampToValueAtTime(f * 5, at + 0.06), filter.frequency.linearRampToValueAtTime(f * 2, at + length), out(osc.connect(filter).connect(envelope(at, 0.03, length, volume))), osc.start(at), osc.stop(at + length + 0.05);
  }, chirp = (at, f, volume) => {
    let osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(f, at), osc.frequency.linearRampToValueAtTime(f * 1.35, at + 0.04), osc.frequency.linearRampToValueAtTime(f * 0.9, at + 0.1), out(osc.connect(envelope(at, 0.015, 0.12, volume))), osc.start(at), osc.stop(at + 0.17);
  }, reed = (f, at, length, volume, { wave = "sawtooth", bright = 4, shake = 7e-3, slide = 0.96 } = {}) => {
    let osc = ctx.createOscillator(), filter = ctx.createBiquadFilter(), g = ctx.createGain(), tremble = ctx.createOscillator(), depth = ctx.createGain();
    osc.type = wave, osc.frequency.setValueAtTime(f * slide, at), osc.frequency.linearRampToValueAtTime(f, at + Math.min(0.12, length * 0.3)), tremble.frequency.value = 5.6, depth.gain.setValueAtTime(0, at), depth.gain.linearRampToValueAtTime(f * shake, at + length * 0.7), tremble.connect(depth).connect(osc.frequency), filter.type = "lowpass", filter.frequency.value = Math.min(9e3, f * bright), g.gain.setValueAtTime(0, at), g.gain.linearRampToValueAtTime(volume, at + Math.min(0.06, length * 0.3)), g.gain.setValueAtTime(volume, at + length * 0.75), g.gain.linearRampToValueAtTime(0, at + length), out(osc.connect(filter).connect(g));
    for (let o of [osc, tremble])
      o.start(at), o.stop(at + length + 0.02);
  }, wash = (type, from, to, at, length, volume, attack = length / 2) => {
    let src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noise, src.loop = !0, filter.type = type, filter.frequency.setValueAtTime(from, at), filter.frequency.linearRampToValueAtTime(to, at + length), g.gain.setValueAtTime(0, at), g.gain.linearRampToValueAtTime(volume, at + attack), g.gain.linearRampToValueAtTime(0, at + length), out(src.connect(filter).connect(g)), src.start(at, random() * 0.9), src.stop(at + length + 0.05);
  }, splash = (at, volume) => wash("bandpass", 2600, 500, at, 0.5, volume, 0.02), conch = (at, length = 3.2, volume = 0.2) => {
    reed(233, at, length, volume, {
      bright: 3,
      slide: 0.8,
      shake: 4e-3
    }), reed(466, at + 0.1, length - 0.2, volume * 0.25, {
      wave: "triangle",
      slide: 0.8,
      shake: 4e-3
    });
  }, crackers = (at, times, volume) => {
    for (let k = 0; k < times; k++) hiss("bandpass", 1400 + random() * 2600, at + k * 0.075 + random() * 0.05, 0.07, volume * (0.5 + random() * 0.5));
  };
  return {
    struck,
    hiss,
    blown,
    drum,
    brass,
    chirp,
    reed,
    wash,
    splash,
    conch,
    crackers,
    rocket: (at, volume) => {
      let osc = ctx.createOscillator();
      osc.frequency.setValueAtTime(600, at), osc.frequency.exponentialRampToValueAtTime(2300, at + 0.8), out(osc.connect(envelope(at, 0.3, 0.85, volume * 0.16))), osc.start(at), osc.stop(at + 0.9), drum(170, 45, at + 0.9, 0.5, volume), hiss("lowpass", 1500, at + 0.9, 0.5, volume), crackers(at + 1.15, 12, volume * 0.35);
    },
    hand: (mark, at, volume, tuning = 1) => {
      (mark === "D" || mark === "d") && drum(190 * tuning, 78 * tuning, at, 0.32, volume), (mark === "D" || mark === "t") && (drum(460 * tuning, 330 * tuning, at, 0.1, volume * 0.45), hiss("bandpass", 2200 * tuning, at, 0.06, volume * 0.5));
    },
    random
  };
}
var TUNES = {
  jingle: "4:1 4:1 4:2 4:1 4:1 4:2 4:1 7:1 0:1.5 2:.5 4:4 5:1 5:1 5:1.5 5:.5 5:1 4:1 4:1 4:.5 4:.5 4:1 2:1 2:1 4:1 2:2 7:2 4:1 4:1 4:2 4:1 4:1 4:2 4:1 7:1 0:1.5 2:.5 4:4 5:1 5:1 5:1.5 5:.5 5:1 4:1 4:1 4:.5 4:.5 7:1 7:1 5:1 2:1 0:4",
  silent: "7:1.5 9:.5 7:1 4:3 7:1.5 9:.5 7:1 4:3 14:2 14:1 11:3 12:2 12:1 7:3 9:2 9:1 12:1.5 11:.5 9:1 7:1.5 9:.5 7:1 4:3 9:2 9:1 12:1.5 11:.5 9:1 7:1.5 9:.5 7:1 4:3 14:2 14:1 17:1.5 14:.5 11:1 12:3 16:3 12:1.5 7:.5 4:1 7:1.5 5:.5 2:1 0:6",
  auld: "-5:1 0:1.5 0:.5 0:1 4:1 2:1.5 0:.5 2:1 4:1 0:1.5 0:.5 4:1 7:1 9:3 9:1 7:1.5 4:.5 4:1 0:1 2:1.5 0:.5 2:1 4:1 0:1.5 -3:.5 -3:1 -5:1 0:3 9:1 7:1.5 4:.5 4:1 0:1 2:1.5 0:.5 2:1 9:1 7:1.5 4:.5 4:1 7:1 9:3 12:1 7:1.5 4:.5 4:1 0:1 2:1.5 0:.5 2:1 4:1 0:1.5 -3:.5 -3:1 -5:1 0:3",
  birthday: "-5:.75 -5:.25 -3:1 -5:1 0:1 -1:2 -5:.75 -5:.25 -3:1 -5:1 2:1 0:2 -5:.75 -5:.25 7:1 4:1 0:1 -1:1 -3:2 5:.75 5:.25 4:1 0:1 2:1 0:3",
  lullaby: "4:.5 4:.5 7:2 4:.5 4:.5 7:2 4:.5 7:.5 12:1 11:1.5 9:.5 9:1 7:1 2:.5 4:.5 5:1 2:1 2:.5 4:.5 5:2 2:.5 5:.5 11:.5 9:.5 7:1 11:1 12:2 0:.5 0:.5 12:2 9:.5 5:.5 7:2 4:.5 0:.5 5:1 7:1 9:1 7:2 0:.5 0:.5 12:2 9:.5 5:.5 7:2 4:.5 0:.5 5:1 4:1 2:1 0:2",
  pomp: "12:2 11:.5 12:.5 14:1 9:2 7:2 5:2 4:.5 5:.5 7:1 2:4",
  jolly: "0:.5 4:1 4:.5 4:.5 2:.5 4:.5 5:1.5 4:1 4:.5 2:1 2:.5 2:.5 0:.5 2:.5 4:1.5 0:1 0:.5 4:1 4:.5 4:.5 2:.5 4:.5 5:1.5 9:1 9:.5 7:.5 7:.5 7:.5 5:1 2:.5 0:2.5",
  joy: "4:1 4:1 5:1 7:1 7:1 5:1 4:1 2:1 0:1 0:1 2:1 4:1 4:1.5 2:.5 2:2 4:1 4:1 5:1 7:1 7:1 5:1 4:1 2:1 0:1 0:1 2:1 4:1 2:1.5 0:.5 0:2"
}, BRIGHT = [
  0,
  2,
  4,
  7,
  9
], DEVOTION = [
  0,
  2,
  4,
  7,
  11
], MINOR5 = [
  0,
  3,
  5,
  7,
  10
], HIJAZ = [
  0,
  1,
  4,
  5,
  7,
  8,
  10
];
function festivalPlayers(kit) {
  let { struck, hiss, blown, drum, brass, reed, wash, splash, conch, crackers, rocket, hand, random } = kit, line = (scale, base) => {
    let walk = (from) => {
      let k = from;
      return [
        ...Array.from({ length: 16 }, () => {
          let now = k;
          return k += [
            -2,
            -1,
            -1,
            1,
            1,
            2
          ][Math.floor(random() * 6)], k > 8 && (k -= 3), k < -1 && (k += 3), now;
        }).slice(0, 14),
        1,
        0
      ];
    }, a = walk(2), b = walk(5);
    return (n) => {
      let d = (Math.floor(n / 16) % 4 === 2 ? b : a)[n % 16];
      return base * 2 ** (Math.floor(d / scale.length) + scale[(d % scale.length + scale.length) % scale.length] / 12);
    };
  }, tune = (notes, base, parts, step, play) => {
    let at = /* @__PURE__ */ new Map(), place = 0;
    for (let note of notes.split(" ")) {
      let [tone, beats] = note.split(":").map(Number);
      at.set(Math.round(place * parts), [base * 2 ** (tone / 12), beats * parts * step]), place += beats;
    }
    let total = Math.round((place + 1) * parts);
    return (n, time) => {
      let note = at.get(n % total);
      note && play(note[0], time, note[1]);
    };
  }, on = (pattern, n) => pattern[n % pattern.length] !== ".", plucked = (scale, base, body, step, pattern, ring = 1.8, drone = 0.1) => {
    let note = line(scale, base);
    return {
      step,
      play: (n, at) => {
        n % 8 === 0 && struck(body, base / 2, at, ring * 1.8, drone), on(pattern, n) ? struck(body, note(n), at, ring, n % 4 === 0 ? 0.24 : 0.18) : random() > 0.85 && struck(body, note(n) * 2, at, ring * 0.6, 0.07);
      }
    };
  }, handBell = (at, volume) => struck(BELL, 1480, at, 0.7, volume), diwali = line(BRIGHT, 523), holi = line(BRIGHT, 587), garba = line([
    0,
    2,
    4,
    5,
    7,
    9,
    10
  ], 440), bansuri = line(BRIGHT, 440), shehnai = line([
    0,
    2,
    4,
    5,
    7,
    9,
    11
  ], 392), santoor = line(BRIGHT, 466), nada = line(BRIGHT, 370), pepa = line(MINOR5, 440), tumbi = line(BRIGHT, 554), kites = line(BRIGHT, 523), harmonium = line([
    0,
    2,
    4,
    5,
    7,
    9,
    10
  ], 311), ektara = line(BRIGHT, 330), rainFlute = line([
    0,
    2,
    5,
    7,
    9
  ], 440), riverFlute = line(DEVOTION, 392), bugle = line([
    0,
    4,
    7
  ], 349), oud = line(HIJAZ, 220), lateOud = line(HIJAZ, 196), clarinet = line(HIJAZ, 370), xylophone = line(BRIGHT, 523), gong = line([
    0,
    1.2,
    2.7,
    6.7,
    7.9
  ], 330), love = line(BRIGHT, 330), organ = line([
    0,
    2,
    3,
    5,
    7,
    8,
    11
  ], 220), spanish = line([
    0,
    2,
    4,
    5,
    7,
    9,
    11
  ], 262), trumpet = line([
    0,
    2,
    4,
    5,
    7,
    9,
    11
  ], 392), whistle = line(BRIGHT, 587), pipe = line([
    0,
    2,
    4,
    5,
    7,
    9,
    10
  ], 466), jingle = tune(TUNES.jingle, 523, 4, 0.085, (f, at) => struck(BAR, f, at, 0.9, 0.26)), silent = tune(TUNES.silent, 392, 2, 0.34, (f, at, l) => {
    struck(BAR, f, at, l + 1, 0.22), struck(BELL, f * 2, at, l, 0.04);
  }), auld = tune(TUNES.auld, 392, 2, 0.27, (f, at, l) => {
    struck(STRING, f, at, l + 0.8, 0.22), reed(f, at, l, 0.06, { wave: "triangle" });
  }), birthday = tune(TUNES.birthday, 392, 4, 0.12, (f, at, l) => {
    struck(BAR, f * 2, at, 1.1, 0.2), struck(STRING, f, at, l + 0.5, 0.2);
  }), lullaby = tune(TUNES.lullaby, 349, 2, 0.36, (f, at, l) => struck(BAR, f * 2, at, l + 1.2, 0.2)), pomp = tune(TUNES.pomp, 262, 2, 0.31, (f, at, l) => {
    brass(f, at, l * 1.5, 0.2), brass(f / 2, at, l * 1.5, 0.12);
  }), jolly = tune(TUNES.jolly, 349, 2, 0.21, (f, at, l) => brass(f, at, Math.max(0.35, l * 1.3), 0.2)), joy = tune(TUNES.joy, 349, 2, 0.24, (f, at, l) => {
    reed(f, at, l * 0.97, 0.13, {
      bright: 3,
      slide: 0.99
    }), struck(STRING, f / 2, at, l + 0.5, 0.12);
  });
  return {
    diwali: {
      step: 0.24,
      play: (n, at) => {
        (n % 2 === 0 || random() > 0.6) && struck(WIRE, diwali(n), at, 1.3, 0.16), n % 8 === 0 && struck(BELL, 523, at, 3, 0.16), n % 32 < 12 && handBell(at, 0.05), n % 32 === 18 && rocket(at, 0.42), n % 32 === 8 && crackers(at, 14, 0.24);
      }
    },
    holi: {
      step: 0.145,
      play: (n, at) => {
        hand("D.tdt.D.Dtt.d.tt"[n % 16], at, 0.55), n % 2 === 0 && n % 64 > 15 && reed(holi(n / 2), at, 0.27, 0.09), (n % 32 === 14 || n % 32 === 30) && splash(at, 0.4), n % 4 === 2 && hiss("highpass", 6500, at, 0.05, 0.1);
      }
    },
    garba: {
      step: 0.16,
      play: (n, at) => {
        hand("D.td.t"[n % 6], at, 0.5, 1.1), n % 3 === 0 && (struck(BAR, 1750, at, 0.09, 0.2), hiss("bandpass", 3600, at, 0.03, 0.35)), n % 6 !== 5 && (n % 3 !== 1 || random() > 0.5) && reed(garba(n), at, 0.2, 0.09, { bright: 5 });
      }
    },
    dhak: {
      step: 0.15,
      play: (n, at) => {
        on("x..x..x.x.xxx.x.", n) && (drum(240, 120, at, 0.16, n % 8 === 0 ? 0.6 : 0.4), hiss("bandpass", 1700, at, 0.05, 0.3)), n % 4 === 0 && struck(GONG, 930, at, 0.45, 0.14), n % 64 === 0 && conch(at, 4, 0.2);
      }
    },
    nagada: {
      step: 0.17,
      play: (n, at) => {
        on("x...x.x.x...xxxx", n) && (drum(130, 60, at, 0.5, n % 8 === 0 ? 0.75 : 0.5), hiss("lowpass", 900, at, 0.12, 0.45)), n % 64 === 32 && brass(233, at, 1.2, 0.2), n % 64 === 40 && brass(349, at, 2.2, 0.22);
      }
    },
    tasha: {
      step: 0.125,
      play: (n, at) => {
        if (on("x.....x...x.....", n) && drum(120, 55, at, 0.4, 0.7), hiss("bandpass", 2700, at, 0.05, on("x..x..x.x..x..xx", n) ? 0.5 : 0.18), drum(560, 480, at, 0.05, 0.12), n % 8 === 4 && hiss("highpass", 5e3, at, 0.35, 0.16), n % 128 === 64) for (let k = 0; k < 10; k++) handBell(at + k * 0.2, 0.05);
      }
    },
    bansuri: {
      step: 0.42,
      play: (n, at) => {
        if (n % 8 === 0) for (let f of [
          110,
          165,
          220
        ]) blown(f, at, 3.5, 0.05);
        if (n % 4 === 0 ? blown(bansuri(n), at, 0.95, 0.27) : (n % 2 === 0 || random() > 0.55) && blown(bansuri(n), at, n % 4 === 2 ? 0.8 : 0.4, 0.21), on("x..x.x..", n)) for (let k = 0; k < 4; k++) struck(BAR, 3100 + k * 170, at + k * 0.035, 0.18, 0.025);
      }
    },
    damru: {
      step: 0.19,
      play: (n, at) => {
        if (n % 16 < 10) for (let k of [0, 0.095]) drum(n % 2 ? 620 : 520, 400, at + k, 0.08, 0.32);
        if (n % 32 === 0) for (let f of [
          69,
          138,
          207
        ]) blown(f, at, 5.8, 0.09);
        n % 64 === 16 && conch(at, 4.2, 0.2), n % 16 === 12 && struck(BELL, 392, at, 3.5, 0.22);
      }
    },
    aarti: {
      step: 0.2,
      play: (n, at) => {
        n % 64 < 56 && handBell(at, n % 2 === 0 ? 0.075 : 0.045), n % 4 === 0 && struck(GONG, 700, at, 0.6, 0.12), n % 16 === 0 && struck(BELL, 330, at, 3.6, 0.24), n % 64 === 0 && conch(at, 4.4, 0.18), hand("D..t..D.t.D.t..."[n % 16], at, 0.22);
      }
    },
    shehnai: {
      step: 0.23,
      play: (n, at) => {
        if (n % 16 === 0) for (let f of [196, 294]) reed(f, at, 3.7, 0.035, { shake: 0 });
        (n % 2 === 0 || random() > 0.6) && reed(shehnai(n), at, n % 4 === 0 ? 0.52 : 0.3, 0.16, {
          bright: 5,
          slide: 0.94,
          shake: 0.012
        }), hand("D.t.d.tt"[n % 8], at, 0.32);
      }
    },
    santoor: {
      step: 0.2,
      play: (n, at) => {
        if (n % 2 === 0 || random() > 0.5) for (let k of n % 8 === 6 ? [
          0,
          0.065,
          0.13
        ] : [0]) struck(WIRE, santoor(n), at + k, 1.2, 0.15);
        n % 16 === 0 && struck(WIRE, 116.5, at, 3, 0.13), hand("D..tt.d.t..tt.dt"[n % 16], at, 0.3, 1.25);
      }
    },
    nadaswaram: {
      step: 0.19,
      play: (n, at) => {
        n % 16 === 0 && reed(185, at, 3.1, 0.05, { shake: 0 }), (n % 2 === 0 || random() > 0.55) && reed(nada(n), at, n % 4 === 0 ? 0.42 : 0.25, 0.16, {
          bright: 7,
          slide: 0.93,
          shake: 0.016
        }), hand("D.ttd.tD.td.ttdt"[n % 16], at, 0.4, 1.15), n % 4 === 0 && struck(BAR, 2600, at, 0.35, 0.07);
      }
    },
    chenda: {
      step: 0.135,
      play: (n, at) => {
        let crowd = Math.floor(n / 32) % 4;
        (on("x..x..x.x..xx.x.", n) || crowd > 1 && random() > 0.35) && (drum(380, 250, at, 0.12, 0.4), hiss("bandpass", 2e3, at, 0.05, 0.4)), n % 8 === 0 && drum(150, 75, at, 0.35, 0.5), n % 4 === 0 && hiss("highpass", 5200, at, 0.3, 0.1 + crowd * 0.04), n % 64 === 48 && reed(262, at, 2, 0.13, { bright: 4 });
      }
    },
    bihu: {
      step: 0.13,
      play: (n, at) => {
        hand("D.tD.tt.D.tDtttt"[n % 16], at, 0.5, 1.2), n % 2 === 0 && n % 32 < 26 && reed(pepa(n / 2), at, 0.24, 0.12, {
          wave: "square",
          bright: 4,
          slide: 0.88,
          shake: 0.02
        }), n % 4 === 0 && hiss("bandpass", 1500, at, 0.05, 0.3);
      }
    },
    bhangra: {
      step: 0.15,
      play: (n, at) => {
        hand("D..tD.tdD..tD.t."[n % 16], at, 0.6, 0.95), (n % 2 === 0 || on("...x...x", n)) && struck(WIRE, tumbi(n % 8), at, 0.28, 0.14), n % 8 === 4 && hiss("bandpass", 1300, at, 0.1, 0.35);
      }
    },
    kites: {
      step: 0.21,
      play: (n, at) => {
        n % 16 === 0 && wash("bandpass", 500, 1100, at, 3.4, 0.3), (n % 2 === 0 || random() > 0.7) && blown(kites(n), at, 0.4, 0.17), hand("D..t..Dt"[n % 8], at, 0.38);
      }
    },
    kirtan: {
      step: 0.24,
      play: (n, at) => {
        if (n % 16 === 0) for (let f of [155.6, 233.1]) reed(f, at, 3.86, 0.06, {
          shake: 0,
          slide: 1,
          bright: 3
        });
        if (n % 2 === 0) for (let k of [1, 2]) reed(harmonium(n), at, n % 4 === 0 ? 0.5 : 0.46, 0.1 / k, {
          shake: 0,
          slide: 1,
          bright: 4
        });
        hand("D..td.t.D.ttd.t."[n % 16], at, 0.3, 1.2), n % 4 === 0 && struck(BAR, 2350, at, 0.5, 0.05);
      }
    },
    veena: plucked(DEVOTION, 294, WIRE, 0.3, "x.xxx.x.", 2.4, 0.16),
    ektara: {
      step: 0.18,
      play: (n, at) => {
        n % 2 === 0 && struck(WIRE, 165, at, 0.7, 0.14), n % 2 === 0 && n % 32 < 28 && blown(ektara(n / 2) * 2, at, 0.34, 0.16), hand("D.t.tdt."[n % 8], at, 0.36, 1.1);
      }
    },
    monsoon: {
      step: 0.4,
      play: (n, at) => {
        if (n % 6 === 0 && wash("highpass", 2600, 2900, at, 3.8, 0.1), random() > 0.4 && struck(BAR, 1500 + random() * 1800, at + random() * 0.3, 0.12, 0.035), n % 32 === 9 && wash("lowpass", 130, 70, at, 3, 0.5, 0.4), (n % 4 === 0 || n % 2 === 0 && random() > 0.3) && blown(rainFlute(n), at, 0.8, 0.22), n % 4 === 2) for (let k = 0; k < 3; k++) struck(BAR, 2900 + k * 200, at + k * 0.05, 0.25, 0.03);
      }
    },
    river: {
      step: 0.45,
      play: (n, at) => {
        if (n % 6 === 0 && wash("bandpass", 700, 950, at, 4.4, 0.2), random() > 0.55 && drum(500 + random() * 500, 900 + random() * 500, at + random() * 0.3, 0.09, 0.05), n % 8 === 0) for (let f of [
          98,
          147,
          196
        ]) blown(f, at, 3.8, 0.05);
        (n % 4 === 0 || n % 2 === 0 && random() > 0.3) && blown(riverFlute(n), at, 0.95, 0.24), n % 16 === 12 && struck(BELL, 784, at, 2.5, 0.07);
      }
    },
    march: {
      step: 0.14,
      play: (n, at) => {
        n % 8 === 0 && drum(115, 55, at, 0.32, 0.6), on("x.xxx.x.x.xxxxxx", n) && hiss("bandpass", 1900, at, 0.07, n % 8 === 4 ? 0.5 : 0.26), n % 4 === 0 && n % 64 < 56 && brass(bugle(n / 4), at, n % 16 === 12 ? 0.9 : 0.5, 0.22), n % 32 === 0 && hiss("highpass", 5e3, at, 0.6, 0.18);
      }
    },
    daf: {
      step: 0.17,
      play: (n, at) => {
        on("x.....x.....", n) && drum(140, 85, at, 0.35, 0.5), on("...x.x..x.xx", n) && hiss("bandpass", 1500, at, 0.08, 0.28), n % 3 === 0 && hiss("highpass", 6500, at, 0.05, 0.07), n % 12 === 0 && struck(GUT, 110, at, 1.6, 0.18), (n % 2 === 0 || random() > 0.6) && struck(GUT, oud(n), at, 0.8, 0.24);
      }
    },
    oud: {
      step: 0.42,
      play: (n, at) => {
        if (n % 8 === 0) for (let f of [98, 147]) struck(GUT, f, at, 3.4, 0.16);
        (n % 2 === 0 || random() > 0.6) && struck(GUT, lateOud(n), at, 1.9, 0.24), n % 16 === 8 && blown(196, at, 3.2, 0.06);
      }
    },
    sleigh: {
      step: 0.085,
      play: (n, at) => {
        if (n % 4 === 0) for (let f of [6800, 8200]) hiss("bandpass", f, at, 0.1, n % 8 === 0 ? 0.32 : 0.2);
        n % 8 === 0 && struck(STRING, n % 16 === 0 ? 131 : 196, at, 0.6, 0.12), jingle(n, at);
      }
    },
    carol: {
      step: 0.34,
      play: (n, at) => {
        if (n % 6 === 0) for (let f of [
          98,
          147,
          196
        ]) blown(f, at, 2.2, 0.05);
        silent(n, at);
      }
    },
    church: {
      step: 0.44,
      play: (n, at) => {
        let ring = [
          12,
          11,
          9,
          7,
          5,
          4,
          2,
          0
        ], row = Math.floor(n / 8), i = n % 8, place = row % 2 === 0 ? i : i ^ 1;
        struck(BELL, 294 * 2 ** (ring[(place + row % 3) % 8] / 12), at, 2.8, 0.18), i === 0 && struck(BELL, 147, at, 5, 0.2);
      }
    },
    midnight: {
      step: 0.27,
      play: (n, at) => {
        if (n < 24) {
          n % 6 === 0 && struck(BELL, 196, at, 4.5, 0.4);
          return;
        }
        let m = n - 24;
        auld(m, at), m % 24 === 12 && rocket(at, 0.35), m % 24 === 20 && crackers(at, 10, 0.16);
      }
    },
    bowls: {
      step: 0.75,
      play: (n, at) => {
        if (n % 6 === 0 && struck(BELL, [
          196,
          220,
          262,
          175
        ][Math.floor(n / 6) % 4], at, 7, 0.34), n % 6 === 3 && struck(BAR, [
          588,
          660,
          784
        ][Math.floor(n / 6) % 3], at, 4, 0.08), n % 8 === 0) for (let f of [
          65.4,
          98,
          130.8
        ]) blown(f, at, 6.2, 0.06);
      }
    },
    klezmer: {
      step: 0.17,
      play: (n, at) => {
        n % 4 === 0 && struck(GUT, n % 8 === 0 ? 92.5 : 138.6, at, 0.4, 0.3), n % 4 === 2 && (struck(GUT, 370, at, 0.18, 0.12), struck(GUT, 466, at, 0.18, 0.12), hiss("highpass", 6e3, at, 0.05, 0.12)), (n % 2 === 0 || random() > 0.65) && reed(clarinet(n), at, n % 4 === 0 ? 0.32 : 0.18, 0.14, {
          wave: "square",
          bright: 3.5,
          slide: 0.92,
          shake: 0.014
        });
      }
    },
    harp: plucked([
      0,
      2,
      4,
      7,
      9
    ], 349, GUT, 0.27, "x.xxx.xx", 2.6, 0.2),
    santur: plucked([
      0,
      2,
      3,
      5,
      7,
      8,
      10
    ], 370, WIRE, 0.2, "xxx.xxxx", 1.3, 0.16),
    lion: {
      step: 0.15,
      play: (n, at) => {
        on("x.xxx.x.x.xxxxxx", n) && (drum(160, 75, at, 0.28, n % 8 === 0 ? 0.65 : 0.42), hiss("bandpass", 1200, at, 0.05, 0.25)), n % 4 === 0 && hiss("highpass", 4200, at, 0.32, 0.26), n % 16 === 0 && struck(GONG, 233, at, 2, 0.24), n % 64 === 40 && crackers(at, 30, 0.34);
      }
    },
    guzheng: plucked(BRIGHT, 294, WIRE, 0.29, "x.x.xxx.", 2, 0.14),
    gayageum: plucked([
      0,
      2,
      5,
      7,
      9
    ], 233, GUT, 0.33, "x..xx.x.", 1.7, 0.18),
    koto: plucked([
      0,
      1,
      5,
      7,
      8
    ], 294, STRING, 0.33, "x.xx..x.", 2, 0.14),
    songkran: {
      step: 0.17,
      play: (n, at) => {
        if (n % 2 === 0 || random() > 0.4) for (let k of [1, 2]) struck(BAR, xylophone(n) * k, at, 0.35, 0.2 / k);
        n % 8 === 0 && struck(GONG, 196, at, 1.4, 0.16), (n % 32 === 12 || n % 32 === 26) && splash(at, 0.42), n % 8 === 4 && drum(260, 150, at, 0.16, 0.3);
      }
    },
    gamelan: {
      step: 0.22,
      play: (n, at) => {
        struck(GONG, gong(n) * 2, at, 0.6, n % 2 === 0 ? 0.12 : 0.07), n % 4 === 0 && struck(GONG, gong(n), at, 1.6, 0.18), n % 16 === 0 && struck(GONG, 82, at, 4.5, 0.4), n % 16 === 8 && struck(GONG, 123, at, 3, 0.25);
      }
    },
    birthday: {
      step: 0.12,
      play: (n, at) => {
        birthday(n, at), n % 4 === 0 && hiss("highpass", 7e3, at, 0.04, 0.1), n % 108 === 104 && crackers(at, 6, 0.14);
      }
    },
    love: {
      step: 0.4,
      play: (n, at) => {
        if (n % 2 === 0) for (let k of [0, 0.22])
          drum(95, 50, at + k, 0.2, k ? 0.28 : 0.42), hiss("lowpass", 260, at + k, 0.1, 0.2);
        n % 4 === 0 && struck(STRING, [
          82.4,
          110,
          123.5,
          82.4
        ][Math.floor(n / 4) % 4] * 2, at, 3, 0.16), (n % 2 === 0 || random() > 0.6) && struck(STRING, love(n) * 2, at, 2.4, 0.17);
      }
    },
    lullaby: {
      step: 0.36,
      play: (n, at) => {
        lullaby(n, at), n % 6 === 1 && struck(BAR, 174.6, at, 2.4, 0.14);
      }
    },
    graduation: {
      step: 0.31,
      play: (n, at) => {
        pomp(n, at), n % 4 === 0 && drum(120, 60, at, 0.3, 0.35), on("..x.x.xx", n) && hiss("bandpass", 1900, at, 0.08, 0.16);
      }
    },
    applause: {
      step: 0.16,
      play: (n, at) => {
        let call = n % 96;
        if (call === 0 || call === 2 || call === 4) for (let f of [
          349,
          440,
          523
        ]) brass(f, at, 0.28, 0.13);
        if (call === 6) for (let f of [
          440,
          523,
          698
        ]) brass(f, at, 1.6, 0.14);
        if (call >= 10) for (let k = 0; k < 4; k++) hiss("bandpass", 900 + random() * 1500, at + random() * 0.16, 0.045, 0.55 * (1 - Math.abs(call - 45) / 60));
        call > 16 && call < 76 && n % 2 === 0 && struck(BAR, trumpet(n / 2), at, 0.9, 0.12);
      }
    },
    jolly: {
      step: 0.21,
      play: (n, at) => {
        jolly(n, at), n % 3 === 1 && struck(GUT, n % 6 === 1 ? 174.6 : 131, at, 0.4, 0.26), n % 6 === 4 && hiss("bandpass", 1500, at, 0.08, 0.3);
      }
    },
    spooky: {
      step: 0.36,
      play: (n, at) => {
        if (n % 10 === 0 && wash("bandpass", 350, 800, at, 4.2, 0.4), n % 2 === 0) for (let k of [0.5, 1]) reed(organ(n / 2), at, 0.68, 0.09, {
          wave: "square",
          bright: 3 * k,
          slide: 1,
          shake: 0.02
        });
        if (n % 24 === 7 && (reed(500, at, 0.7, 0.1, {
          wave: "sine",
          slide: 0.6,
          shake: 0.03
        }), reed(420, at + 0.8, 1, 0.08, {
          wave: "sine",
          slide: 1.2,
          shake: 0.03
        })), n % 32 === 0 && struck(BELL, 131, at, 5, 0.3), n % 24 === 20) for (let k of [
          0,
          0.17,
          0.34
        ]) struck(BAR, 900 + k * 500, at + k, 0.12, 0.1);
      }
    },
    bonfire: {
      step: 0.2,
      play: (n, at) => {
        n % 12 === 0 && wash("lowpass", 500, 420, at, 3.6, 0.35), random() > 0.35 && hiss("bandpass", 1500 + random() * 3500, at + random() * 0.2, 0.03, 0.12 + random() * 0.25), n % 26 === 6 && rocket(at, 0.45), n % 26 === 18 && crackers(at, 12, 0.24);
      }
    },
    guitar: {
      step: 0.21,
      play: (n, at) => {
        let root = [
          131,
          175,
          196,
          131
        ][Math.floor(n / 16) % 4];
        n % 8 === 0 && struck(GUT, root, at, 2, 0.26), n % 2 === 1 && struck(GUT, root * [
          2,
          2.5,
          3,
          2.5
        ][(n - 1) / 2 % 4], at, 1.1, 0.11), n % 2 === 0 && struck(GUT, spanish(n / 2) * 2, at, 1.3, 0.2);
      }
    },
    samba: {
      step: 0.125,
      play: (n, at) => {
        n % 8 === 4 && drum(110, 58, at, 0.4, 0.75), n % 8 === 0 && drum(140, 90, at, 0.2, 0.4), hiss("highpass", 6e3, at, 0.05, n % 4 === 0 || n % 4 === 3 ? 0.24 : 0.12), on("x.x.xx.x.x.xx.x.", n) && struck(BAR, n % 16 < 8 ? 880 : 1175, at, 0.16, 0.15), on("x..x..x...x..x..", n) && hiss("bandpass", 1800, at, 0.08, 0.34), n % 64 === 60 && reed(2300, at, 0.45, 0.06, {
          wave: "sine",
          shake: 0.03
        });
      }
    },
    mariachi: {
      step: 0.17,
      play: (n, at) => {
        if (n % 6 === 0 && struck(GUT, n % 24 < 12 ? 98 : 147, at, 0.7, 0.36), n % 6 === 2 || n % 6 === 4) for (let f of [
          294,
          370,
          440
        ]) struck(GUT, f, at, 0.25, 0.1);
        if (n % 48 < 40 && (n % 3 === 0 || random() > 0.75)) for (let k of [1, 1.26]) brass(trumpet(n) * k, at, n % 6 === 0 ? 0.45 : 0.24, 0.12);
      }
    },
    whistle: {
      step: 0.125,
      play: (n, at) => {
        (n % 6 !== 5 || random() > 0.4) && reed(whistle(n), at, 0.13, 0.17, {
          wave: "triangle",
          bright: 6,
          slide: 0.98
        }), n % 3 === 0 && (drum(150, 95, at, 0.18, n % 6 === 0 ? 0.45 : 0.28), hiss("bandpass", 700, at, 0.05, 0.2)), n % 12 === 0 && struck(GUT, n % 24 === 0 ? 147 : 196, at, 1, 0.2);
      }
    },
    bagpipe: {
      step: 0.24,
      play: (n, at) => {
        if (n % 16 === 0) for (let f of [
          116.5,
          233,
          349.5
        ]) reed(f, at, 3.95, 0.045, {
          shake: 0,
          slide: 1
        });
        (n % 2 === 0 || random() > 0.6) && reed(pipe(n), at, n % 2 === 0 && random() > 0.3 ? 0.46 : 0.24, 0.12, {
          bright: 7,
          slide: 1.12,
          shake: 0
        }), on("x.xxx.x.", n) && hiss("bandpass", 1800, at, 0.06, 0.14);
      }
    },
    djembe: {
      step: 0.15,
      play: (n, at) => {
        on("x...x...x.....x.", n) && drum(135, 65, at, 0.4, 0.65), on("..xx..x...xx..x.", n) && (drum(420, 300, at, 0.12, 0.35), hiss("bandpass", 1600, at, 0.05, 0.3)), on("x.x.xx.x.x.x", n) && struck(BAR, 1245, at, 0.14, 0.09), n % 2 === 0 && n % 64 > 31 && struck(BAR, xylophone(n / 2) / 2, at, 0.6, 0.2);
      }
    },
    joy: {
      step: 0.24,
      play: (n, at) => joy(n, at)
    }
  };
}
var SCALES = [
  [
    0,
    2,
    4,
    7,
    9
  ],
  [
    0,
    2,
    5,
    7,
    10
  ],
  [
    0,
    4,
    5,
    7,
    11
  ]
], LOUDNESS = {
  box: 0.32,
  piano: 0.42,
  flute: 0.4,
  bells: 0.3,
  dhol: 0.55,
  celebration: 0.8,
  birds: 0.55
};
function compose(ctx, sound, seed) {
  let start = ctx.currentTime, general = GENERAL_SOUNDS.includes(sound) ? sound : null, beats = sound === "dhol" || sound === "celebration", master = ctx.createGain();
  master.gain.setValueAtTime(0, start), master.gain.linearRampToValueAtTime(general ? LOUDNESS[general] : 0.6, start + (general && !beats ? 1 : 0.1));
  let limit = ctx.createDynamicsCompressor();
  master.connect(limit).connect(ctx.destination);
  let echo = ctx.createDelay(1);
  echo.delayTime.value = 0.34;
  let feedback = ctx.createGain();
  feedback.gain.value = 0.28;
  let wet = ctx.createGain();
  wet.gain.value = beats ? 0.12 : general ? 0.7 : 0.3, echo.connect(feedback).connect(echo), echo.connect(wet).connect(master);
  let h = 7;
  for (let c of seed) h = h * 31 + c.charCodeAt(0) >>> 0;
  let random = () => (h = Math.imul(h, 1664525) + 1013904223 >>> 0) / 4294967296, scale = SCALES[h % SCALES.length], root = 261.63 * 2 ** (h % 5 / 12), pitch = (degree) => root * 2 ** (Math.floor(degree / 5) + scale[(degree % 5 + 5) % 5] / 12), kit = instruments(ctx, master, echo, random), { struck, hiss, blown, drum, brass, chirp } = kit, phrase = Array.from({ length: 16 }, (_, i) => i % 4 === 0 ? [
    0,
    2,
    4,
    5
  ][(h >>> i / 2) % 4] : Math.floor(random() * 7) + 1), bass = (i) => pitch([
    0,
    3,
    2,
    0
  ][Math.floor(i / 4)] - 5), vary = (i) => pitch(phrase[i] + (random() > 0.86 ? 1 : 0)), PLAYERS = {
    box: {
      step: 0.36,
      play: (i, at) => {
        i % 4 === 0 && struck(BAR, bass(i), at, 2.6, 0.2), (i % 2 === 0 || random() > 0.45) && struck(BAR, vary(i), at, 1.7, 0.24);
      }
    },
    piano: {
      step: 0.46,
      play: (i, at) => {
        i % 4 === 0 && struck(STRING, bass(i) / 2, at, 3.6, 0.22), i % 4 === 2 && struck(STRING, bass(i) * 1.5, at, 2.4, 0.09), (i % 2 === 0 || random() > 0.7) && struck(STRING, vary(i), at + random() * 0.015, 2.6, 0.2);
      }
    },
    flute: {
      step: 0.5,
      play: (i, at) => {
        if (i % 8 === 0) for (let [f, v] of [[root / 2, 0.09], [root * 0.75, 0.05]]) blown(f, at, 4.1, v);
        i % 4 === 0 ? blown(vary(i), at, 1.05, 0.24) : (i % 2 === 0 || random() > 0.72) && blown(vary(i), at, i % 4 === 2 ? 0.95 : 0.45, 0.19);
      }
    },
    bells: {
      step: 0.4,
      play: (i, at) => {
        i % 8 === 0 && struck(BELL, root, at, 5, 0.26), (i % 2 === 0 || random() > 0.75) && struck(BELL, vary(i) * 2, at, 1.6, 0.08);
      }
    },
    dhol: {
      step: 0.155,
      play: (i, at) => {
        [
          0,
          3,
          6,
          10,
          12
        ].includes(i) && drum(150, 62, at, 0.34, i % 6 === 0 ? 0.6 : 0.45), ([
          0,
          2,
          3,
          4,
          6,
          8,
          10,
          11,
          12,
          14
        ].includes(i) || random() > 0.8) && (drum(420, 300, at, 0.09, i % 4 === 0 ? 0.24 : 0.15), hiss("bandpass", 2300, at, 0.06, i % 4 === 0 ? 0.3 : 0.17)), i % 4 === 0 && struck(BAR, pitch(12), at, 0.3, 0.05);
      }
    },
    celebration: {
      step: 0.21,
      play: (i, at) => {
        let chord = [
          0,
          5,
          7,
          0
        ][Math.floor(i / 4)];
        if (i % 4 === 0) {
          drum(130, 55, at, 0.25, 0.4);
          for (let n of [
            0,
            4,
            7
          ]) brass(root * 2 ** ((chord + n) / 12), at, 0.5, 0.09);
        }
        i % 4 === 2 && hiss("bandpass", 1500, at, 0.13, 0.42), hiss("highpass", 7e3, at, 0.04, 0.1), i % 4 !== 3 && brass(root * 2 * 2 ** ((chord + [
          0,
          4,
          7,
          12
        ][(phrase[i] + i) % 4]) / 12), at, 0.24, 0.14);
      }
    },
    birds: {
      step: 0.42,
      play: (i, at) => {
        if (i % 8 === 0) for (let f of [
          root / 2,
          root * 0.75,
          root * 1.25
        ]) blown(f, at, 3.5, 0.05);
        if (i % 4 === 0 && random() > 0.35 && struck(BAR, vary(i), at, 2, 0.1), random() > 0.5) {
          let f = 2300 + random() * 1700, times = 2 + Math.floor(random() * 4), volume = 0.05 + random() * 0.09;
          for (let k = 0; k < times; k++) chirp(at + random() * 0.05 + k * 0.13, f * (1 + k % 2 * 0.12), volume);
        }
      }
    }
  }, own = general ? null : festivalPlayers(kit)[sound], { step, play } = own ?? PLAYERS[general], beat = 0, time = start + 0.15;
  return {
    master,
    schedule(until) {
      for (; time < until; time += step) play(own ? beat++ : beat++ % 16, time);
    }
  };
}
var LENGTH = 60, current = null;
function stopMusic() {
  current?.stop(), current = null;
}
function playMusic(sound, seed, onEnd) {
  stopMusic();
  let ctx = new AudioContext();
  ctx.resume();
  let { master, schedule } = compose(ctx, sound, seed), tick = () => ctx.currentTime > LENGTH ? finish() : schedule(ctx.currentTime + 0.6), finish = () => {
    stopMusic(), onEnd?.();
  }, hidden = () => document.hidden && finish();
  tick();
  let timer = setInterval(tick, 200);
  document.addEventListener("visibilitychange", hidden), current = { stop() {
    clearInterval(timer), document.removeEventListener("visibilitychange", hidden), master.gain.cancelScheduledValues(ctx.currentTime), master.gain.setTargetAtTime(0, ctx.currentTime, 0.15), setTimeout(() => {
      ctx.close();
    }, 700);
  } };
}
var pick = (a) => a[Math.floor(Math.random() * a.length)];
function Effects({ design, playing, playKey }) {
  let ref = (0, import_react.useRef)(null);
  return (0, import_react.useEffect)(() => {
    let canvas = ref.current, effect = design.effect;
    if (!canvas || !playing || effect === "none" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ctx = canvas.getContext("2d"), p = getPalette(design.palette), colours = [
      p.a,
      p.b,
      p.c,
      p.glow
    ], w = 0, h = 0, frame = 0, last = performance.now(), clock = 0, next = 0, parts = [], size = () => {
      let ratio = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth, h = canvas.clientHeight, canvas.width = w * ratio, canvas.height = h * ratio, ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    size();
    let observer = new ResizeObserver(size);
    observer.observe(canvas);
    let area = () => Math.min(1.6, w * h / 5e5 + 0.5), drop = (kind, up = !1, colour = pick(colours)) => ({
      x: Math.random() * w,
      y: up ? h + 10 : -12,
      vx: (Math.random() - 0.5) * 24,
      vy: (up ? -1 : 1) * (28 + Math.random() * 45),
      r: 3 + Math.random() * 5,
      spin: Math.random() * 6.3,
      turn: (Math.random() - 0.5) * 2.4,
      life: up ? 5 + Math.random() * 3 : 60,
      colour,
      kind
    }), burst = (kind, n, x, y, speed, life) => {
      let colour = pick(colours);
      for (let i = 0; i < n; i++) {
        let a = i / n * Math.PI * 2 + Math.random() * 0.2, s = speed * (0.55 + Math.random() * 0.6);
        parts.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          r: kind === "puff" ? 22 + Math.random() * 46 : 1.6 + Math.random() * 1.4,
          spin: 0,
          turn: 0,
          life: life * (0.7 + Math.random() * 0.5),
          colour: kind === "puff" ? pick(colours) : colour,
          kind
        });
      }
    }, emit = () => {
      let early = clock < 8;
      switch (effect) {
        case "fireworks":
          return burst("spark", 34, w * (0.12 + Math.random() * 0.76), h * (0.08 + Math.random() * 0.3), 110, 1.5), early ? 0.75 : 3.2;
        case "colours":
          return burst("puff", 7, Math.random() * w, h * (0.15 + Math.random() * 0.8), 46, 2.8), early ? 0.7 : 3.4;
        case "confetti":
          return parts.push(drop("square")), (early ? 0.035 : 0.4) / area();
        case "petals":
          return parts.push(drop("petal")), (early ? 0.16 : 0.6) / area();
        case "hearts":
          return parts.push(drop("heart", !0)), (early ? 0.2 : 0.75) / area();
        case "snow":
          return parts.push({
            ...drop("dot", !1, "#ffffff"),
            r: 1.2 + Math.random() * 3
          }), (early ? 0.06 : 0.12) / area();
        case "embers":
          return parts.push({
            ...drop("dot", !0, pick([p.a, p.glow])),
            r: 0.8 + Math.random() * 2
          }), (early ? 0.09 : 0.24) / area();
        default:
          return parts.push({
            ...drop("spark"),
            x: Math.random() * w,
            y: Math.random() * h,
            vx: 0,
            vy: 0,
            r: 1.4 + Math.random() * 2.6,
            life: 1.1 + Math.random(),
            colour: pick([
              p.glow,
              p.a,
              "#ffffff"
            ])
          }), (early ? 0.07 : 0.22) / area();
      }
    }, paint = (o) => {
      if (ctx.globalAlpha = Math.max(0, Math.min(o.kind === "puff" ? 0.2 : 0.95, o.life * (o.kind === "puff" ? 0.12 : 1))), ctx.fillStyle = o.colour, ctx.save(), ctx.translate(o.x, o.y), ctx.rotate(o.spin), ctx.beginPath(), o.kind === "petal") ctx.ellipse(0, 0, o.r * 1.7, o.r * 0.8 * Math.abs(Math.cos(o.spin * 0.8)) + 1, 0, 0, 7);
      else if (o.kind === "square") ctx.rect(-o.r, -o.r * 0.6 * Math.cos(o.spin * 2), o.r * 2, o.r * 1.2 * Math.cos(o.spin * 2));
      else if (o.kind === "heart") {
        let s = o.r * 1.5;
        ctx.rotate(-o.spin), ctx.moveTo(0, s * 0.9), ctx.bezierCurveTo(-s * 1.7, -s * 0.3, -s * 0.8, -s * 1.4, 0, -s * 0.5), ctx.bezierCurveTo(s * 0.8, -s * 1.4, s * 1.7, -s * 0.3, 0, s * 0.9);
      } else ctx.arc(0, 0, o.r, 0, 7);
      ctx.fill(), ctx.restore();
    }, tick = (now) => {
      let dt = Math.min(0.05, (now - last) / 1e3);
      last = now, clock += dt;
      for (let guard = 0; clock > next && guard < 6; guard++) next = Math.max(next, clock - 0.1) + emit();
      ctx.clearRect(0, 0, w, h), parts = parts.filter((o) => o.life > 0 && o.y < h + 20 && o.y > -30), parts.length > 420 && parts.splice(0, parts.length - 420);
      for (let o of parts)
        o.life -= dt, o.spin += o.turn * dt, o.kind === "spark" && effect === "fireworks" ? (o.vy += 48 * dt, o.vx *= 0.985) : o.kind !== "puff" ? o.x += Math.sin(clock * 1.4 + o.r * 9) * 14 * dt : o.r += 12 * dt, o.x += o.vx * dt, o.y += o.vy * dt, paint(o);
      ctx.globalAlpha = 1, frame = requestAnimationFrame(tick);
    }, visibility = () => {
      cancelAnimationFrame(frame), document.hidden || (last = performance.now(), frame = requestAnimationFrame(tick));
    };
    return visibility(), document.addEventListener("visibilitychange", visibility), () => {
      cancelAnimationFrame(frame), observer.disconnect(), document.removeEventListener("visibilitychange", visibility), ctx.clearRect(0, 0, w, h);
    };
  }, [
    design.effect,
    design.palette,
    playing,
    playKey
  ]), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
    ref,
    "aria-hidden": !0,
    className: "no-print pointer-events-none absolute inset-0 size-full"
  });
}
function useSharing(g) {
  let t = useT(), text = shareText(g, t), links = shareLinks(text), count = (c) => countShare(g.token, c);
  return {
    text,
    links,
    count,
    async copy() {
      let ok = await copyText(g.url);
      return ok ? (toast.success(t("greeting.linkCopied")), count("copy")) : toast.error(t("Copying is blocked in this browser. Press and hold the link to copy it.")), ok;
    },
    async native() {
      try {
        await navigator.share({
          title: text.title,
          text: `${text.before}
`,
          url: text.url
        }), count("native");
      } catch (e) {
        e.name !== "AbortError" && toast.error(t("Sharing did not work. Copy the link instead."));
      }
    }
  };
}
function LinkBox({ g }) {
  let t = useT(), { copy } = useSharing(g), [done, setDone] = (0, import_react.useState)(!1);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "flex items-center gap-2 rounded-xl border border-line bg-tint p-1.5 ps-4",
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
      readOnly: !0,
      value: g.url,
      dir: "ltr",
      "aria-label": t("Link to the greeting"),
      onFocus: (e) => e.target.select(),
      className: "min-w-0 flex-1 bg-transparent py-2 outline-none"
    }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
      size: "sm",
      onClick: async () => setDone(await copy()),
      children: [done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {}), t(done ? "common.copied" : "greeting.copyLink")]
    })]
  });
}
function SharePanel({ g, compact }) {
  let t = useT(), { sharing } = useSite(), { links, count, native } = useSharing(g), [canShare, setCanShare] = (0, import_react.useState)(!1), [qr, setQr] = (0, import_react.useState)(!1);
  (0, import_react.useEffect)(pauseGoogle, []), (0, import_react.useEffect)(() => setCanShare(typeof navigator.share == "function"), []);
  let api = `/api/v1/greetings/${g.token}`, item = "flex min-h-13 items-center gap-3 rounded-xl border border-line px-4 text-start hover:border-accent hover:text-accent [&_svg]:size-5 [&_svg]:shrink-0", Out = ({ to, channel, children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
    href: to,
    target: /^https/.test(to) ? "_blank" : void 0,
    rel: "noopener noreferrer",
    onClick: () => count(channel),
    className: item,
    children
  });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-4",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "grid grid-cols-2 gap-2.5",
        children: [
          sharing.whatsapp && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            asChild: !0,
            variant: "whatsapp",
            size: "lg",
            className: cn("px-3 text-base", !sharing.telegram && "col-span-2"),
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
              href: links.whatsapp,
              target: "_blank",
              rel: "noopener noreferrer",
              onClick: () => count("whatsapp"),
              children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, {}), "WhatsApp"]
            })
          }),
          sharing.telegram && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            asChild: !0,
            variant: "telegram",
            size: "lg",
            className: cn("px-3 text-base", !sharing.whatsapp && "col-span-2"),
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
              href: links.telegram,
              target: "_blank",
              rel: "noopener noreferrer",
              onClick: () => count("telegram"),
              children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, {}), "Telegram"]
            })
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "col-span-2",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinkBox, { g })
          }),
          canShare && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
            type: "button",
            onClick: native,
            className: cn(item, "col-span-2 justify-center font-semibold"),
            children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, {}), t("Other apps on this device")]
          }),
          sharing.facebook && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Out, {
            to: links.facebook,
            channel: "facebook",
            children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
              "aria-hidden": !0,
              className: "grid size-5 place-items-center rounded bg-current/15 text-sm",
              children: "f"
            }), "Facebook"]
          }),
          sharing.x && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Out, {
            to: links.x,
            channel: "x",
            children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
              "aria-hidden": !0,
              className: "grid size-5 place-items-center rounded bg-current/15 text-sm",
              children: "X"
            }), t("Post on X")]
          }),
          sharing.sms && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Out, {
            to: links.sms,
            channel: "sms",
            children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquareText, {}), "SMS"]
          }),
          sharing.email && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Out, {
            to: links.email,
            channel: "email",
            children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, {}), t("Email")]
          })
        ]
      }),
      !compact && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScheduleBox, { g }),
      !compact && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
          className: "pt-1 text-xl",
          children: t("Keep or print it")
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "grid grid-cols-2 gap-2.5",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
              href: `${api}/card.png`,
              download: !0,
              onClick: () => count("image"),
              className: item,
              children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageDown, {}), t("greeting.download")]
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
              href: `${api}/card.pdf`,
              download: !0,
              onClick: () => count("pdf"),
              className: item,
              children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {}), t("greeting.pdf")]
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
              type: "button",
              className: item,
              "aria-expanded": qr,
              onClick: () => {
                qr || count("qr"), setQr(!qr);
              },
              children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, {}), t("greeting.qr")]
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
              type: "button",
              className: item,
              onClick: () => {
                count("print"), window.print();
              },
              children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, {}), t("greeting.print")]
            })
          ]
        }),
        qr && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "grid place-items-center gap-3 rounded-2xl bg-white p-4 text-[#2a1033]",
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
            src: `${api}/qr.svg`,
            alt: t("QR code that opens this greeting"),
            width: 220,
            height: 220
          }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
            href: `${api}/qr.svg`,
            download: "greeting-qr.svg",
            className: "font-semibold underline underline-offset-4",
            children: t("Save the QR code")
          })]
        })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
        className: "text-[.98rem] text-muted",
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
          className: "py-1",
          children: t("See the message that goes with it")
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          className: "mt-2 rounded-xl bg-tint p-4 break-words whitespace-pre-line",
          children: shareMessage(shareText(g, t))
        })]
      })
    ]
  });
}

export {
  stopMusic,
  playMusic,
  Effects,
  useSharing,
  SharePanel
};

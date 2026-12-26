import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));

// apps/web/dist/server/assets/src-BW1gYfQs.js
var p = (name, bg, a, b, c, glow, paper, ink) => ({
  name,
  bg,
  a,
  b,
  c,
  glow,
  paper,
  ink
}), PALETTES = {
  marigold: p("Marigold night", [
    "#1d0b3a",
    "#4a1259",
    "#8f2350"
  ], "#ff9d1e", "#ffcf4a", "#e8336d", "#ffe39a", "#fff8ea", "#4a1140"),
  rani: p("Rani pink", [
    "#5a0638",
    "#a80f58",
    "#e2427a"
  ], "#ffd166", "#ff8fb1", "#ffffff", "#ffe0ec", "#fff3f7", "#6a0a3c"),
  gulal: p("Gulal", [
    "#3a1a78",
    "#8a2a94",
    "#f0567a"
  ], "#ffc93c", "#22c7b8", "#ff5d8f", "#fff2b8", "#fffafd", "#46207a"),
  emerald: p("Emerald", [
    "#04231f",
    "#0a4a40",
    "#13766a"
  ], "#f0c75e", "#7fd6b8", "#fff4d6", "#ffe9ab", "#f3fbf6", "#07392f"),
  midnight: p("Midnight", [
    "#070f2b",
    "#142456",
    "#32478f"
  ], "#f6c667", "#9db8ff", "#f4f1ff", "#ffe8b3", "#f4f7ff", "#121f4d"),
  pine: p("Pine and berry", [
    "#06231c",
    "#0d3d2e",
    "#1c5a41"
  ], "#d8343f", "#f1c559", "#f6fbf7", "#ffeec2", "#f7fbf6", "#0c3a2b"),
  tricolour: p("Tricolour", [
    "#0e1b4d",
    "#223a86",
    "#5b7bc9"
  ], "#ff9a2e", "#ffffff", "#1f9a4d", "#ffe7c4", "#ffffff", "#12235f"),
  saffron: p("Saffron dawn", [
    "#7a1c0a",
    "#cc4412",
    "#f59b2c"
  ], "#ffe08a", "#fff3d1", "#8a1538", "#fff0bd", "#fff8ec", "#6e1c0c"),
  peacock: p("Peacock", [
    "#02283f",
    "#05506e",
    "#0e8a94"
  ], "#f5c451", "#4fd0c0", "#5b5bd6", "#ffedb5", "#f0fafb", "#053c55"),
  sky: p("Open sky", [
    "#1d64b8",
    "#55a4e8",
    "#c9e9ff"
  ], "#ff7a3d", "#ffd24a", "#e0447c", "#fff6d6", "#f3faff", "#123f73"),
  harvest: p("Harvest", [
    "#5b2a08",
    "#a85a14",
    "#e6a63a"
  ], "#ffe08a", "#6d9c3a", "#c5402a", "#fff0c0", "#fffaee", "#5a2c0a"),
  leaf: p("Banana leaf", [
    "#0f3d1c",
    "#24702f",
    "#6cab3f"
  ], "#ffd34d", "#fff6d0", "#f27a3a", "#fff3b8", "#f8fcef", "#17461f"),
  crimson: p("Crimson and gold", [
    "#3d0410",
    "#8c0f1f",
    "#c9282d"
  ], "#ffd15c", "#ff8f6b", "#fff1d0", "#ffe5a1", "#fff7f3", "#6c0a17"),
  rose: p("Rose", [
    "#5c1238",
    "#b43466",
    "#f08aa4"
  ], "#ffd9de", "#fff0f0", "#ff4f79", "#ffeaf0", "#fff6f8", "#6b1540"),
  lilac: p("Lilac", [
    "#2c1c5e",
    "#6344a8",
    "#b89be8"
  ], "#ffd76e", "#ffb3d1", "#ffffff", "#fdf0ff", "#faf7ff", "#36236f"),
  ocean: p("Ocean", [
    "#03283d",
    "#0a5c7a",
    "#38a5b5"
  ], "#ffe08c", "#bff0ea", "#ff8d6b", "#e8fffb", "#f2fbfc", "#06425a"),
  pumpkin: p("Pumpkin", [
    "#170c2b",
    "#36184f",
    "#7a2f4a"
  ], "#ff8a1f", "#a4d65e", "#ffd76e", "#ffcf8a", "#fff7ee", "#32173f"),
  slate: p("Slate and brass", [
    "#101a2c",
    "#1f3150",
    "#3c557d"
  ], "#d9b36a", "#a9bcd8", "#ffffff", "#f6e8c8", "#f7f9fc", "#1a2a45"),
  lotus: p("Lotus pond", [
    "#143049",
    "#2f6a80",
    "#8fb9b0"
  ], "#f7a6bd", "#ffe3a6", "#fff3f5", "#fff4d9", "#f7fbf9", "#1b4056"),
  dawn: p("First light", [
    "#3b3a7a",
    "#c0628a",
    "#ffb870"
  ], "#fff0b8", "#ffd18a", "#ff7f66", "#fff7da", "#fff9f1", "#403569")
};
Object.keys(PALETTES);
var getPalette = (id) => PALETTES[id] ?? PALETTES.marigold, n$2 = (v) => (Math.round(v * 100) / 100).toString(), times$2 = (count, f) => Array.from({ length: count }, (_, i) => f(i)).join(""), polar$1 = (r, deg) => [r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180)], at$1 = (x, y, s, body, rot = 0) => `<g transform="translate(${n$2(x)} ${n$2(y)}) rotate(${n$2(rot)}) scale(${n$2(s)})">${body}</g>`, circle$2 = (x, y, r, fill, extra = "") => `<circle cx="${n$2(x)}" cy="${n$2(y)}" r="${n$2(r)}" fill="${fill}" ${extra}/>`, path$2 = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`, line$2 = (d, stroke, w, extra = "") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`, rect$2 = (x, y, w, h, fill, rx = 0, extra = "") => `<rect x="${n$2(x)}" y="${n$2(y)}" width="${n$2(w)}" height="${n$2(h)}" rx="${rx}" fill="${fill}" ${extra}/>`, halo = (x, y, r, p2, id, o = 0.55) => `<radialGradient id="${id}"><stop offset="0" stop-color="${p2.glow}" stop-opacity="${o}"/><stop offset="1" stop-color="${p2.glow}" stop-opacity="0"/></radialGradient>${circle$2(x, y, r, `url(#${id})`)}`, star = (x, y, r, fill, points = 5, inner = 0.42, rot = -90) => path$2(`M${times$2(points * 2, (i) => {
  let [a, b] = polar$1(i % 2 ? r * inner : r, rot + i * 180 / points);
  return `${i ? "L" : ""}${n$2(x + a)} ${n$2(y + b)}`;
})}Z`, fill), petalRing = (count, inner, length, width, fill, rot = 0, extra = "") => times$2(count, (i) => `<path transform="rotate(${n$2(rot + 360 / count * i)})" d="M0 ${n$2(-inner)}C${n$2(width)} ${n$2(-inner - length * 0.35)} ${n$2(width * 0.6)} ${n$2(-inner - length * 0.8)} 0 ${n$2(-inner - length)}C${n$2(-width * 0.6)} ${n$2(-inner - length * 0.8)} ${n$2(-width)} ${n$2(-inner - length * 0.35)} 0 ${n$2(-inner)}Z" fill="${fill}" ${extra}/>`), mandala = (p2, r = 100) => at$1(0, 0, r / 100, circle$2(0, 0, 97, "none", `stroke="${p2.a}" stroke-width="1.5" stroke-dasharray="1 6" stroke-linecap="round"`) + petalRing(16, 58, 32, 11, p2.c, 0) + petalRing(16, 60, 22, 6, p2.a, 0) + times$2(16, (i) => {
  let [x, y] = polar$1(88, i * 22.5 + 11.25);
  return circle$2(x, y, 3, p2.b);
}) + circle$2(0, 0, 60, p2.a) + circle$2(0, 0, 54, p2.bg[1]) + petalRing(12, 20, 32, 11, p2.b, 15) + petalRing(12, 20, 24, 6, p2.c, 15) + circle$2(0, 0, 22, p2.a) + petalRing(8, 4, 16, 7, p2.paper) + circle$2(0, 0, 6, p2.c)), flame = (x, y, s, p2) => at$1(x, y, s, `<g class="flame">${path$2("M0 0C-13 -10 -10 -24 0 -42C10 -24 13 -10 0 0Z", p2.a)}${path$2("M0 -2C-7 -9 -5 -18 0 -30C5 -18 7 -9 0 -2Z", p2.glow)}</g>`), diya = (p2, id) => halo(0, -30, 70, p2, id) + flame(0, -8, 1.15, p2) + path$2("M-46 -12C-30 -4 30 -4 46 -12C52 -10 50 -2 44 4C34 24 18 32 0 32C-18 32 -34 24 -44 4C-50 -2 -52 -10 -46 -12Z", "#b5482a") + path$2("M-46 -12C-30 -20 30 -20 46 -12C30 -4 -30 -4 -46 -12Z", "#7c2c1a") + line$2("M-36 8C-18 18 18 18 36 8", p2.b, 2.4) + times$2(7, (i) => circle$2(-27 + i * 9, 18 - Math.abs(i - 3) * 1.6 + 2, 1.8, p2.b)), lotusFlower = (p2, light = p2.a, dark = p2.c) => [
  -62,
  62,
  -40,
  40,
  -20,
  20,
  0
].map((r, i) => `<path transform="rotate(${r})" d="M0 0C20 -22 17 -52 0 -72C-17 -52 -20 -22 0 0Z" fill="${i % 2 ? light : dark}" stroke="${p2.paper}" stroke-opacity=".5" stroke-width="1"/>`).join(""), blossom$1 = (x, y, r, fill, centre, petals = 5, rot = 0) => at$1(x, y, r / 20, times$2(petals, (i) => {
  let [a, b] = polar$1(10, 360 / petals * i + rot);
  return circle$2(a, b, 8.4, fill);
}) + circle$2(0, 0, 5, centre)), marigoldHead$2 = (x, y, r, light, dark) => at$1(x, y, r / 20, circle$2(0, 0, 18, dark) + times$2(12, (i) => {
  let [a, b] = polar$1(14, i * 30);
  return circle$2(a, b, 6, i % 2 ? light : dark);
}) + times$2(8, (i) => {
  let [a, b] = polar$1(7, i * 45);
  return circle$2(a, b, 5, light);
}) + circle$2(0, 0, 4, dark)), leafShape$1 = (x, y, s, rot, fill, vein) => at$1(x, y, s, path$2("M0 0C16 -12 18 -38 0 -58C-18 -38 -16 -12 0 0Z", fill) + line$2("M0 0V-48", vein, 1.6), rot), burst = (x, y, r, c1, c2, rays = 16) => at$1(x, y, r / 50, `<g class="burst">${times$2(rays, (i) => {
  let d = 360 / rays * i, [a, b] = polar$1(i % 2 ? 14 : 18, d), [e, f] = polar$1(i % 2 ? 34 : 48, d);
  return line$2(`M${n$2(a)} ${n$2(b)}L${n$2(e)} ${n$2(f)}`, i % 2 ? c2 : c1, 2.2) + circle$2(e * 1.08, f * 1.08, 2, i % 2 ? c1 : c2);
})}</g>`), heart = (x, y, s, fill, rot = 0) => at$1(x, y, s, path$2("M0 18C-30 -2 -22 -26 -8 -24C-3 -23 0 -19 0 -15C0 -19 3 -23 8 -24C22 -26 30 -2 0 18Z", fill), rot), dome = (x, w, base, h, fill, tip) => path$2(`M${x - w / 2} ${base}C${x - w * 0.75} ${base - h * 0.55} ${x - w * 0.12} ${base - h * 0.7} ${x} ${base - h}C${x + w * 0.12} ${base - h * 0.7} ${x + w * 0.75} ${base - h * 0.55} ${x + w / 2} ${base}Z`, fill) + line$2(`M${x} ${base - h}V${base - h - 9}`, tip, 2) + circle$2(x, base - h - 11, 2.6, tip), crescent = (x, y, r, fill, rot = -25) => at$1(x, y, r / 50, path$2("M14 -48A50 50 0 1 0 14 48A40 40 0 1 1 14 -48Z", fill), rot), lantern = (x, y, s, p2, id) => at$1(x, y, s, halo(0, 0, 48, p2, id, 0.5) + line$2("M0 -60V-30", p2.a, 1.5) + path$2("M-9 -26L0 -36L9 -26Z", p2.a) + path$2("M-14 -24H14L20 -10V14L12 26H-12L-20 14V-10Z", p2.a) + path$2("M-10 -19H10L15 -8V12L9 21H-9L-15 12V-8Z", p2.glow) + line$2("M0 -19V21M-15 -8H15M-15 12H15", p2.a, 1.6) + rect$2(-8, 26, 16, 5, p2.a, 2) + line$2("M0 31V42", p2.a, 1.5)), roundLantern = (x, y, s, p2) => at$1(x, y, s, line$2("M0 -60V-28", p2.a, 1.5) + '<ellipse cx="0" cy="0" rx="32" ry="25" fill="#d8232f"/><ellipse cx="0" cy="0" rx="18" ry="25" fill="#ee4b43"/><ellipse cx="0" cy="0" rx="6" ry="25" fill="#ff7a5e"/>' + rect$2(-13, -30, 26, 7, p2.a, 2) + rect$2(-13, 23, 26, 7, p2.a, 2) + times$2(5, (i) => line$2(`M${-8 + i * 4} 30V48`, p2.a, 1.4))), bauble = (x, y, r, fill, p2) => circle$2(x, y, r, fill) + circle$2(x - r * 0.35, y - r * 0.35, r * 0.25, "#ffffff", 'opacity=".55"') + rect$2(x - r * 0.2, y - r * 1.22, r * 0.4, r * 0.3, p2.b, 1), wave = (y, fill, o = 1) => path$2(`M-150 ${y}C-110 ${y - 12} -90 ${y + 10} -50 ${y}S10 ${y - 10} 50 ${y}S110 ${y + 10} 150 ${y}V${y + 40}H-150Z`, fill, `opacity="${o}"`), gift = (x, y, s, box, ribbon) => at$1(x, y, s, rect$2(-24, -34, 48, 34, box, 3) + rect$2(-27, -44, 54, 12, box, 3) + rect$2(-5, -44, 10, 44, ribbon) + path$2("M0 -44C-22 -46 -22 -66 -8 -62C-2 -60 0 -52 0 -44C0 -52 2 -60 8 -62C22 -66 22 -46 0 -44Z", ribbon)), balloon = (x, y, s, fill, string) => at$1(x, y, s, line$2("M0 32C-6 52 8 66 0 90", string, 1.4) + `<ellipse cx="0" cy="0" rx="24" ry="30" fill="${fill}"/>` + path$2("M-4 33L0 28L4 33Z", fill) + '<ellipse cx="-9" cy="-11" rx="5" ry="8" fill="#fff" opacity=".45" transform="rotate(20 -9 -11)"/>'), chakra = (r, stroke) => circle$2(0, 0, r, "none", `stroke="${stroke}" stroke-width="${n$2(r * 0.1)}"`) + circle$2(0, 0, r * 0.15, stroke) + times$2(24, (i) => {
  let [x, y] = polar$1(r, i * 15);
  return line$2(`M0 0L${n$2(x)} ${n$2(y)}`, stroke, r * 0.035);
}), pot = (p2, body = "#c4562c") => path$2("M-44 0C-60 34 -36 66 0 66C36 66 60 34 44 0Z", body) + rect$2(-42, -12, 84, 14, body, 7) + rect$2(-36, -10, 72, 5, "#ffffff", 2, 'opacity=".25"') + line$2("M-48 22C-24 32 24 32 48 22", p2.b, 3) + times$2(7, (i) => circle$2(-36 + i * 12, 40 - Math.abs(3 - i) * 1.6, 3, p2.paper)), mountain = (x, w, h, base, fill, snow) => path$2(`M${x - w / 2} ${base}L${x} ${base - h}L${x + w / 2} ${base}Z`, fill) + path$2(`M${x} ${base - h}L${x - w * 0.14} ${base - h * 0.72}L${x - w * 0.04} ${base - h * 0.78}L${x + w * 0.04} ${base - h * 0.68}L${x + w * 0.14} ${base - h * 0.72}Z`, snow), person = (x, y, s, robe, skin) => at$1(x, y, s, circle$2(0, -46, 11, skin) + path$2("M-18 20C-18 -18 -12 -34 0 -34C12 -34 18 -18 18 20Z", robe)), MOTIFS = {
  lights: (p2, id) => mandalaBase(p2) + at$1(-66, 50, 0.62, diya(p2, id + "a")) + at$1(66, 50, 0.62, diya(p2, id + "b")) + at$1(0, 34, 1.12, diya(p2, id + "c")) + burst(-58, -62, 26, p2.a, p2.b) + burst(54, -74, 32, p2.c, p2.b) + burst(0, -44, 14, p2.b, p2.a, 12),
  colours: (p2) => {
    let splash = (x, y, r, c, rot) => at$1(x, y, r / 50, path$2("M-46 2C-58 -20 -30 -28 -26 -40C-20 -56 2 -42 10 -50C24 -62 34 -36 44 -26C60 -12 44 4 50 18C56 36 28 32 18 44C6 58 -10 40 -24 44C-44 48 -36 20 -46 2Z", c, 'opacity=".88"') + times$2(9, (i) => {
      let [a, b] = polar$1(56 + i % 3 * 9, i * 40);
      return circle$2(a, b, 2 + i % 4, c);
    }), rot), bowl = (x, y, c) => at$1(x, y, 0.62, path$2("M-40 0C-34 -34 34 -34 40 0Z", c) + path$2("M-46 0H46C44 26 24 36 0 36C-24 36 -44 26 -46 0Z", "#b7722d") + rect$2(-48, -4, 96, 8, "#e2a24b", 4));
    return splash(-48, -34, 48, p2.c, 0) + splash(46, -44, 54, p2.a, 40) + splash(0, 4, 58, p2.b, 80) + splash(-6, -64, 34, "#8b5cf6", 20) + bowl(-58, 54, p2.c) + bowl(58, 54, p2.b) + bowl(0, 62, p2.a);
  },
  rakhi: (p2, id) => halo(0, 0, 100, p2, id, 0.35) + line$2("M-100 26C-70 -6 -52 -4 -34 0M34 0C52 4 70 6 100 -26", p2.a, 5) + line$2("M-100 34C-70 4 -52 4 -34 4M34 -4C52 -4 70 -2 100 -34", p2.c, 3) + [
    -62,
    -50,
    50,
    62
  ].map((x) => circle$2(x, x < 0 ? -1 : 1, 5, p2.b)).join("") + at$1(0, 0, 0.46, mandala(p2)) + times$2(3, (i) => line$2(`M${-98 - i * 3} ${30 + i * 4}l-12 ${10 + i * 5}M${98 + i * 3} ${-30 - i * 4}l12 ${-10 - i * 5}`, p2.b, 2.4)),
  crescent: (p2, id) => halo(0, -40, 95, p2, id, 0.5) + crescent(-4, -42, 44, p2.a) + star(24, -46, 9, p2.a) + mosque(p2) + lantern(-78, -52, 0.62, p2, id + "l") + lantern(80, -64, 0.52, p2, id + "m"),
  kaaba: (p2, id) => halo(0, 10, 100, p2, id, 0.4) + crescent(52, -62, 20, p2.a) + path$2("M-46 -22L6 -36L54 -20V54L6 72L-46 52Z", "#16151b") + path$2("M-46 -22L6 -36L54 -20L4 -6Z", "#2c2a33") + line$2("M-46 2L4 18L54 4", p2.a, 6) + path$2("M20 34L36 29V58L20 63Z", p2.a) + times$2(9, (i) => circle$2(-96 + i * 24, 74 + i % 2 * 5, 6, p2.paper, 'opacity=".85"')),
  tree: (p2, id) => halo(0, -10, 105, p2, id, 0.35) + rect$2(-7, 58, 14, 22, "#7a4a25") + [
    [
      62,
      60,
      48
    ],
    [
      50,
      32,
      46
    ],
    [
      36,
      2,
      42
    ],
    [
      22,
      -26,
      34
    ]
  ].map(([w, y, h], i) => path$2(`M0 ${y - h}C${w * 0.4} ${y - h * 0.4} ${w * 0.7} ${y - 6} ${w} ${y}C${w * 0.4} ${y + 8} ${-w * 0.4} ${y + 8} ${-w} ${y}C${-w * 0.7} ${y - 6} ${-w * 0.4} ${y - h * 0.4} 0 ${y - h}Z`, i % 2 ? "#2f9a63" : "#23804f")).join("") + line$2("M-44 50C-14 62 24 56 46 42M-32 22C-8 32 18 28 34 14M-22 -4C-4 4 12 0 24 -10", p2.b, 2.6) + bauble(-28, 40, 6, p2.a, p2) + bauble(16, 46, 7, p2.b, p2) + bauble(34, 28, 5, p2.a, p2) + bauble(-12, 14, 6, p2.a, p2) + bauble(12, -8, 5, p2.b, p2) + bauble(-8, -30, 4, p2.a, p2) + star(0, -64, 15, p2.b) + gift(-60, 82, 0.62, p2.a, p2.b) + gift(58, 82, 0.72, p2.b, p2.a),
  tricolour: (p2) => {
    let sweep = (y, c) => path$2(`M-100 ${y}C-60 ${y - 34} -20 ${y + 22} 20 ${y - 6}S74 ${y - 34} 100 ${y - 16}V${y + 10}C70 ${y - 8} 50 ${y - 2} 20 ${y + 20}S-60 ${y - 8} -100 ${y + 26}Z`, c);
    return sweep(-32, "#ff9a2e") + sweep(-6, "#ffffff") + sweep(20, "#1f9a4d") + at$1(4, -1, 1, circle$2(0, 4, 15, "#fff") + at$1(0, 4, 1, chakra(12, "#1a3a9c"))) + [-70, 74].map((x, i) => at$1(x, -66 + i * 12, 0.36, dove(p2), i ? 8 : -8)).join("") + redFort(p2);
  },
  toran: (p2) => mandalaBase(p2) + kalash(p2) + times$2(2, (i) => at$1(i ? 62 : -62, 66, 0.55, diya(p2, `t${i}`))),
  dandiya: (p2, id) => halo(0, 0, 100, p2, id, 0.3) + at$1(0, 0, 0.72, mandala(p2)) + [-32, 32].map((r) => at$1(0, 0, 1, rect$2(-5, -94, 10, 188, p2.c, 5) + times$2(8, (i) => rect$2(-5, -86 + i * 23, 10, 8, i % 2 ? p2.a : p2.b)) + circle$2(0, -96, 7, p2.a) + circle$2(0, 96, 7, p2.a) + line$2("M0 100c-6 8 -10 10 -8 18M0 100c4 8 8 10 6 18", p2.b, 2.4), r)).join(""),
  arrow: (p2, id) => halo(0, -10, 100, p2, id, 0.5) + circle$2(0, -10, 58, p2.b, 'opacity=".25"') + line$2("M-34 -78C46 -56 46 40 -34 62", p2.a, 8) + line$2("M-34 -78L-52 -8L-34 62", p2.paper, 1.8) + line$2("M-66 -8H70", p2.paper, 4) + path$2("M70 -20L94 -8L70 4L76 -8Z", p2.a) + path$2("M-66 -8l-14 -10h10l12 10l-12 10h-10Z", p2.c) + line$2("M4 -60c10 6 16 14 18 22M22 24c-2 8 -8 16 -18 22", p2.b, 3),
  goddess: (p2, id) => halo(0, -10, 105, p2, id, 0.45) + petalRing(24, 56, 34, 7, p2.a) + circle$2(0, 0, 58, p2.c) + circle$2(0, 0, 52, p2.paper) + path$2("M-34 -10C-26 -22 -10 -20 -5 -9C-14 -3 -26 -3 -34 -10ZM34 -10C26 -22 10 -20 5 -9C14 -3 26 -3 34 -10Z", "#2a1220") + circle$2(-19, -12, 4.5, "#fff") + circle$2(19, -12, 4.5, "#fff") + circle$2(-19, -12, 2.6, "#1a0a14") + circle$2(19, -12, 2.6, "#1a0a14") + path$2("M0 -44C6 -36 6 -28 0 -22C-6 -28 -6 -36 0 -44Z", "#d3202f") + circle$2(0, -17, 4, "#d3202f") + line$2("M-38 -26C-28 -34 -14 -33 -7 -25M38 -26C28 -34 14 -33 7 -25", "#2a1220", 3) + path$2("M-12 22C-4 17 4 17 12 22C6 30 -6 30 -12 22Z", "#c81d3a") + line$2("M4 4a7 7 0 1 1 7 7", p2.a, 2.2) + at$1(0, 90, 0.4, lotusFlower(p2)),
  modak: (p2, id) => halo(0, 6, 100, p2, id, 0.45) + `<ellipse cx="0" cy="62" rx="84" ry="16" fill="${p2.a}"/><ellipse cx="0" cy="58" rx="74" ry="12" fill="${p2.b}"/>` + [
    [
      -38,
      50,
      0.62
    ],
    [
      38,
      50,
      0.62
    ],
    [
      0,
      54,
      0.78
    ],
    [
      0,
      2,
      0.62
    ]
  ].map(([x, y, s]) => at$1(x, y, s, path$2("M0 -76C8 -50 48 -34 46 0C44 10 -44 10 -46 0C-48 -34 -8 -50 0 -76Z", "#fff3dc") + line$2("M0 -72C-6 -44 -26 -30 -28 4M0 -72C6 -44 26 -30 28 4M0 -72V6", "#e2bd85", 3))).join("") + blossom$1(-74, 44, 14, "#e02d3c", p2.b) + blossom$1(74, 44, 14, "#e02d3c", p2.b) + leafShape$1(0, -48, 0.6, 0, "#2f9a52", p2.b),
  feather: (p2, id) => halo(0, -20, 95, p2, id, 0.3) + at$1(-6, 0, 1, line$2("M22 96C6 50 0 10 0 -20", p2.a, 3) + times$2(13, (i) => line$2(`M${n$2(16 - i * 1.7)} ${n$2(76 - i * 9)}q-22 -8 -30 -26M${n$2(16 - i * 1.7)} ${n$2(76 - i * 9)}q14 -14 18 -30`, i % 2 ? "#1fa88f" : "#2bc4a0", 2)) + path$2("M0 -96C40 -80 44 -30 4 -6C-40 -24 -42 -76 0 -96Z", "#159a7f") + path$2("M0 -84C30 -70 32 -34 3 -16C-28 -30 -30 -68 0 -84Z", p2.a) + path$2("M0 -74C22 -62 22 -38 2 -26C-20 -36 -20 -60 0 -74Z", "#1696c9") + path$2("M0 -64C12 -56 13 -42 1 -36C-11 -42 -12 -56 0 -64Z", "#14246b"), 14) + at$1(26, 58, 1, rect$2(-86, -6, 150, 12, "#c68a3c", 6) + times$2(6, (i) => circle$2(-46 + i * 17, 0, 3, "#5a3410")) + rect$2(-86, -6, 10, 12, p2.c, 4) + rect$2(46, -6, 6, 12, p2.c), -10),
  trident: (p2, id) => halo(0, -30, 95, p2, id, 0.45) + mountain(-52, 120, 90, 86, p2.bg[1], p2.paper) + mountain(50, 130, 110, 86, p2.bg[2], p2.paper) + rect$2(-3, -50, 6, 134, p2.a, 3) + line$2("M-26 -84C-30 -50 -18 -42 0 -42C18 -42 30 -50 26 -84", p2.a, 6) + path$2("M0 -100L7 -78L0 -46L-7 -78Z", p2.a) + path$2("M-26 -92l5 14h-10ZM26 -92l5 14h-10Z", p2.a) + at$1(0, -14, 1, path$2("M-15 -12L15 -12L4 0L15 12L-15 12L-4 0Z", p2.c) + line$2("M-15 -12H15M-15 12H15", p2.b, 3)) + crescent(58, -66, 20, p2.paper, -40),
  kites: (p2) => {
    let kite = (x, y, s, a, b, rot) => at$1(x, y, s, path$2("M0 -48L38 0L0 48L-38 0Z", a) + path$2("M0 -48L38 0L0 0Z", b) + path$2("M0 48L-38 0L0 0Z", b) + line$2("M-38 0C-16 -14 16 -14 38 0M0 -48V48", p2.paper, 1.6) + path$2("M0 48l-12 16h24Z", a) + line$2("M0 64C10 90 -16 104 2 130", p2.paper, 1.4), rot);
    return kite(-44, -40, 0.82, p2.a, p2.b, -18) + kite(48, -16, 1, p2.c, p2.a, 14) + kite(-14, 48, 0.55, p2.b, p2.c, 26);
  },
  pongal: (p2, id) => halo(0, -20, 100, p2, id, 0.4) + circle$2(0, -52, 24, p2.a) + times$2(12, (i) => {
    let [a, b] = polar$1(30, i * 30), [c, d] = polar$1(40, i * 30);
    return line$2(`M${n$2(a)} ${n$2(b - 52)}L${n$2(c)} ${n$2(d - 52)}`, p2.a, 3);
  }) + [
    -76,
    -66,
    68,
    78
  ].map((x, i) => line$2(`M${x} 84L${x * 0.86} -70`, i % 2 ? "#7d9c3a" : "#9b4a8a", 7) + times$2(4, (k) => line$2(`M${n$2(x * (1 - 0.14 * (k * 36 / 154)))} ${70 - k * 36}h.1`, p2.b, 8)) + line$2(`M${x * 0.86} -70q${x < 0 ? -20 : 20} -10 ${x < 0 ? -26 : 26} 12M${x * 0.86} -70q${x < 0 ? 12 : -12} -18 ${x < 0 ? 24 : -24} -8`, "#5fa348", 3)).join("") + at$1(0, 18, 0.92, path$2("M-34 -8C-40 -26 -20 -24 -16 -30C-8 -40 8 -40 16 -30C20 -24 40 -26 34 -8Z", "#fffaf0") + pot(p2)) + times$2(3, (i) => line$2(`M${-26 + i * 26} 82q6 -8 12 0`, "#c4562c", 3)),
  pookalam: (p2) => `<g transform="translate(0 28) scale(1 .62)">${[
    [96, "#ff9a1f"],
    [82, "#ffd23f"],
    [68, "#d9264a"],
    [54, "#ffffff"],
    [42, "#ff7a1a"],
    [30, "#7a2ea0"],
    [18, "#ffd23f"],
    [8, "#d9264a"]
  ].map(([r, c], i) => times$2(Math.round(r / 2.6), (k) => {
    let [x, y] = polar$1(r, 360 / Math.round(r / 2.6) * k + i * 7);
    return circle$2(x, y, 7.2, c);
  })).join("")}</g>` + snakeBoat(p2),
  wheat: (p2, id) => halo(0, -30, 95, p2, id, 0.45) + circle$2(0, -30, 34, p2.a) + times$2(9, (i) => {
    let x = -88 + i * 22, lean = (i - 4) * 5;
    return line$2(`M${x} 86Q${x + lean * 0.3} 30 ${x + lean} ${-10 - i % 2 * 14}`, "#e9b949", 3) + times$2(5, (k) => {
      let y = -6 - i % 2 * 14 + k * 11, cx = x + lean * (1 - k * 0.09);
      return at$1(cx - 5, y, 0.24, path$2("M0 0C16 -12 18 -38 0 -58C-18 -38 -16 -12 0 0Z", "#f6cf65"), -28) + at$1(cx + 5, y, 0.24, path$2("M0 0C16 -12 18 -38 0 -58C-18 -38 -16 -12 0 0Z", "#ffdf85"), 28);
    });
  }) + at$1(0, 56, 0.72, drum(p2)),
  sunriver: (p2, id) => medallion(id, halo(0, -10, 110, p2, id, 0.7) + circle$2(0, 4, 44, p2.a) + times$2(14, (i) => {
    let d = 180 + 13.846153846153847 * i, [a, b] = polar$1(52, d), [c, e] = polar$1(i % 2 ? 66 : 76, d);
    return line$2(`M${n$2(a)} ${n$2(b + 4)}L${n$2(c)} ${n$2(e + 4)}`, p2.a, 3);
  }) + wave(14, p2.bg[1]) + times$2(4, (i) => line$2(`M${-26 + i * 6} ${24 + i * 9}H${26 - i * 6}`, p2.b, 2.6, 'opacity=".8"')) + at$1(-54, 58, 0.55, basket(p2)) + at$1(54, 58, 0.55, basket(p2)) + at$1(0, 66, 0.42, diya(p2, id + "d"))),
  moonsieve: (p2, id) => halo(20, -26, 90, p2, id, 0.5) + circle$2(26, -34, 34, p2.glow) + circle$2(16, -42, 5, p2.b, 'opacity=".5"') + circle$2(36, -26, 7, p2.b, 'opacity=".4"') + at$1(-14, 18, 1, circle$2(0, 0, 52, p2.c, 'opacity=".92"') + circle$2(0, 0, 44, p2.paper, 'opacity=".28"') + times$2(9, (i) => line$2(`M${-40 + i * 10} ${n$2(-Math.sqrt(Math.max(0, 1800 - (-40 + i * 10) ** 2)))}V${n$2(Math.sqrt(Math.max(0, 1800 - (-40 + i * 10) ** 2)))}M${n$2(-Math.sqrt(Math.max(0, 1800 - (-40 + i * 10) ** 2)))} ${-40 + i * 10}H${n$2(Math.sqrt(Math.max(0, 1800 - (-40 + i * 10) ** 2)))}`, p2.b, 1, 'opacity=".8"')) + times$2(16, (i) => {
    let [x, y] = polar$1(48, i * 22.5);
    return circle$2(x, y, 2.4, p2.a);
  })) + at$1(58, 62, 0.55, diya(p2, id + "e")),
  gurdwara: (p2, id) => medallion(id, halo(0, -10, 105, p2, id, 0.5) + rect$2(-62, 6, 124, 46, p2.a, 2) + rect$2(-44, -20, 88, 28, p2.b, 2) + dome(0, 48, -20, 40, p2.a, p2.paper) + dome(-52, 18, 6, 20, p2.a, p2.paper) + dome(52, 18, 6, 20, p2.a, p2.paper) + dome(-34, 12, -20, 14, p2.a, p2.paper) + dome(34, 12, -20, 14, p2.a, p2.paper) + times$2(5, (i) => path$2(`M${-50 + i * 22} 52V32a7 8 0 0 1 14 0V52Z`, p2.ink)) + times$2(4, (i) => path$2(`M${-35 + i * 20} 6V-6a5 6 0 0 1 10 0V6Z`, p2.ink)) + wave(58, p2.bg[1]) + times$2(7, (i) => line$2(`M${-60 + i * 18} 66H${-50 + i * 18}M${-50 + i * 16} 76H${-42 + i * 16}`, p2.a, 2.4, 'opacity=".7"'))),
  bodhi: (p2, id) => medallion(id, halo(0, -14, 105, p2, id, 0.55) + path$2("M0 -84C10 -62 62 -48 58 -8C55 26 22 36 0 26C-22 36 -55 26 -58 -8C-62 -48 -10 -62 0 -84Z", p2.b, 'opacity=".9"') + line$2("M0 -76V40M0 14C-20 8 -36 -2 -44 -18M0 14C20 8 36 -2 44 -18M0 -14C-14 -20 -24 -28 -30 -40M0 -14C14 -20 24 -28 30 -40", p2.a, 2) + at$1(0, 78, 0.82, lotusFlower(p2)) + wave(82, p2.bg[1], 0.8)),
  ahimsa: (p2, id) => halo(0, 0, 105, p2, id, 0.4) + petalRing(24, 66, 26, 6, p2.a) + circle$2(0, 0, 66, p2.b) + circle$2(0, 0, 60, p2.paper) + at$1(0, 24, 0.72, lotusFlower(p2)) + times$2(24, (i) => {
    let [x, y] = polar$1(54, i * 15);
    return circle$2(x, y, 1.8, p2.c);
  }),
  temple: (p2, id) => halo(0, -20, 110, p2, id, 0.5) + path$2("M-28 80V10C-28 -30 -14 -56 0 -84C14 -56 28 -30 28 10V80Z", p2.a) + times$2(6, (i) => line$2(`M${-27 + i} ${60 - i * 16}H${27 - i}`, p2.c, 2)) + path$2("M-74 80V34C-74 10 -62 -8 -50 -24C-38 -8 -28 10 -28 34V80ZM74 80V34C74 10 62 -8 50 -24C38 -8 28 10 28 34V80Z", p2.b) + path$2("M-10 80V52a10 12 0 0 1 20 0V80Z", p2.ink) + path$2("M0 -100V-84M0 -100l22 7l-22 7Z", p2.c, `stroke="${p2.c}" stroke-width="2"`) + rect$2(-92, 78, 184, 8, p2.c, 2),
  chariot: (p2) => rect$2(-60, 26, 120, 22, p2.c, 3) + times$2(6, (i) => rect$2(-56 + i * 20, 30, 10, 14, p2.a, 2)) + path$2("M-46 26V-4H46V26Z", p2.b) + times$2(4, (i) => rect$2(-40 + i * 24, -4, 6, 30, p2.c)) + path$2("M-56 -4C-40 -30 -24 -58 0 -84C24 -58 40 -30 56 -4Z", p2.a) + times$2(5, (i) => path$2(`M${-46 + i * 20} -4L${n$2(-0.2 * (-46 + i * 20))} -76L${-36 + i * 20} -4Z`, p2.c, 'opacity=".75"')) + line$2("M0 -84V-102", p2.paper, 2) + path$2("M0 -102l24 8l-24 8Z", p2.a) + [
    -42,
    0,
    42
  ].map((x) => at$1(x, 62, 1, circle$2(0, 0, 20, p2.a) + circle$2(0, 0, 14, p2.ink) + times$2(8, (i) => {
    let [a, b] = polar$1(16, i * 45);
    return line$2(`M0 0L${n$2(a)} ${n$2(b)}`, p2.a, 2.6);
  }) + circle$2(0, 0, 5, p2.b))).join("") + line$2("M-60 48C-84 54 -92 66 -110 68", p2.b, 3),
  swing: (p2) => line$2("M-92 -84C-40 -100 40 -100 92 -84", "#7a5226", 9) + [
    -70,
    -36,
    0,
    40,
    74
  ].map((x, i) => leafShape$1(x, -80, 0.6, 180 + (i - 2) * 14, i % 2 ? "#3aa35b" : "#2a8248", p2.b)).join("") + line$2("M-34 -90L-34 42M34 -90L34 42", p2.b, 3) + times$2(10, (i) => marigoldHead$2(i % 2 ? 34 : -34, -70 + Math.floor(i / 2) * 24, 7, p2.a, p2.c)) + rect$2(-48, 40, 96, 10, p2.a, 4) + person(0, 32, 0.92, p2.c, "#c98a5e") + path$2("M-12 -14C-16 -26 16 -26 12 -14L16 6H-16Z", p2.a, 'opacity=".85"'),
  veena: (p2, id) => halo(0, 0, 100, p2, id, 0.45) + at$1(0, 6, 1, circle$2(-54, 26, 26, "#b86a2c") + circle$2(-54, 26, 14, "#7d421a") + rect$2(-40, 16, 130, 12, "#8d5423", 6) + times$2(9, (i) => rect$2(-28 + i * 12, 14, 2.4, 16, p2.a)) + circle$2(62, 40, 15, "#b86a2c") + path$2("M88 14c16 -4 18 -20 6 -22", "none", 'stroke="#8d5423" stroke-width="8" stroke-linecap="round"') + line$2("M-60 22H88M-60 26H88", p2.paper, 0.9), -24) + times$2(9, (i) => blossom$1(-80 + i * 20, 80 - i % 2 * 8, 9, p2.a, p2.c)) + blossom$1(-66, -64, 12, p2.a, p2.c) + blossom$1(74, -30, 9, p2.a, p2.c),
  gudi: (p2) => rect$2(-3, -60, 6, 146, "#a86b2d", 3) + path$2("M-5 -52C-34 -40 -40 10 -26 44C-10 34 -4 20 0 2C6 24 14 36 30 42C40 6 32 -40 5 -52Z", p2.a) + line$2("M-32 -8C-16 0 -8 -8 0 -4C10 -8 20 0 35 -8M-31 20C-20 26 -10 20 -4 18M31 20C22 26 12 20 6 16", p2.c, 5) + path$2("M-16 -62H16C22 -76 14 -90 8 -92H-8C-14 -90 -22 -76 -16 -62Z", "#c9853a") + rect$2(-18, -64, 36, 6, p2.b, 3) + times$2(9, (i) => marigoldHead$2(-28 + i * 7, -52 + Math.abs(4 - i) * -1.4 + 6, 6, p2.b, p2.a)) + at$1(-10, -92, 0.4, leafShape$1(0, 0, 1, -30, "#3aa35b", p2.b) + leafShape$1(24, 0, 1, 0, "#3aa35b", p2.b) + leafShape$1(48, 0, 1, 30, "#3aa35b", p2.b)) + rect$2(-50, 80, 100, 8, p2.c, 3) + mandalaDots(p2),
  baby: (p2) => crescent(0, -4, 62, p2.a, -18) + at$1(6, 24, 0.8, circle$2(0, -20, 18, "#f2c59c") + path$2("M-40 30C-40 -4 -16 -8 0 -6C22 -8 44 4 44 30Z", p2.b) + line$2("M-8 -20q3 3 6 0M4 -20q3 3 6 0", "#7a4a30", 2) + path$2("M-18 -24C-16 -44 16 -44 18 -24C8 -32 -8 -32 -18 -24Z", p2.c)) + [
    -70,
    58,
    74
  ].map((x, i) => star(x, [
    -60,
    -72,
    -14
  ][i], [
    9,
    12,
    7
  ][i], p2.b)).join("") + cloud(-46, 72, 0.9, p2.paper) + cloud(52, 78, 0.7, p2.paper),
  balloons: (p2) => balloon(-50, -34, 1.05, p2.a, p2.paper) + balloon(50, -26, 1, p2.c, p2.paper) + balloon(0, -62, 1.12, p2.b, p2.paper) + at$1(0, 80, 0.86, cake(p2)),
  hearts: (p2, id) => halo(0, 0, 105, p2, id, 0.4) + heart(-22, 0, 2.5, p2.c, -12) + heart(30, 14, 2, p2.a, 14) + heart(-58, -56, 0.7, p2.b, -20) + heart(64, -50, 0.9, p2.b, 18) + heart(4, -72, 0.55, p2.a) + times$2(5, (i) => rose(-64 + i * 32, 76 + i % 2 * 6, 0.62, p2)),
  rings: (p2, id) => halo(0, -6, 100, p2, id, 0.55) + circle$2(-24, 6, 40, "none", `stroke="${p2.a}" stroke-width="9"`) + circle$2(26, 6, 40, "none", `stroke="${p2.b}" stroke-width="9"`) + line$2("M-1 -26A40 40 0 0 1 13 0", p2.a, 9) + path$2("M-24 -34L-38 -52L-32 -62H-16L-10 -52Z", p2.paper) + line$2("M-38 -52H-10M-32 -62L-24 -34L-16 -62", p2.a, 1.4) + times$2(5, (i) => rose(-68 + i * 34, 74 + i % 2 * 5, 0.66, p2)),
  mandap: (p2) => rect$2(-78, -44, 9, 126, p2.a, 3) + rect$2(69, -44, 9, 126, p2.a, 3) + path$2("M-90 -40C-60 -84 -30 -76 0 -96C30 -76 60 -84 90 -40C60 -52 30 -46 0 -56C-30 -46 -60 -52 -90 -40Z", p2.c) + times$2(13, (i) => marigoldHead$2(-84 + i * 14, -38 + Math.sin(i * 1.57) * 5, 7, p2.b, p2.a)) + times$2(6, (i) => marigoldHead$2(i % 2 ? 74 : -74, -18 + Math.floor(i / 2) * 26, 7, p2.b, p2.a)) + person(-20, 62, 1.12, p2.a, "#c98a5e") + person(22, 62, 1.06, p2.c, "#d99c72") + path$2("M9 14C10 -2 36 -2 36 14L42 40H4Z", p2.c, 'opacity=".9"') + path$2("M-32 8C-32 -6 -8 -6 -8 8C-16 2 -24 2 -32 8Z", p2.b) + at$1(0, 84, 0.42, path$2("M-40 0H40L30 -16H-30Z", "#a34a24") + flame(-12, -14, 1, p2) + flame(12, -14, 1.1, p2) + flame(0, -14, 1.5, p2)),
  house: (p2, id) => halo(0, 0, 100, p2, id, 0.35) + rect$2(-54, -10, 108, 88, p2.paper, 3) + path$2("M-72 -6L0 -68L72 -6Z", p2.c) + rect$2(-14, 26, 28, 52, p2.a, 3) + circle$2(8, 54, 2.4, p2.ink) + [-38, 20].map((x) => rect$2(x, 6, 20, 20, p2.b, 2) + line$2(`M${x + 10} 6v20M${x} 16h20`, p2.paper, 2)).join("") + rect$2(32, -58, 13, 28, p2.c) + times$2(9, (i) => marigoldHead$2(-20 + i * 5, 24 + Math.sin(i / 8 * Math.PI) * 5, 4, p2.b, p2.a)) + at$1(-66, 78, 0.5, tree2(p2)) + at$1(66, 78, 0.6, tree2(p2)),
  cap: (p2, id) => halo(0, -10, 100, p2, id, 0.4) + path$2("M-44 0V30C-24 48 24 48 44 30V0Z", p2.ink) + path$2("M0 -48L86 -10L0 28L-86 -10Z", "#1d2540") + path$2("M0 -40L70 -10L0 20L-70 -10Z", "#2f3b63") + line$2("M0 -10L58 6V44", p2.a, 3) + circle$2(58, 48, 5, p2.a) + line$2("M58 52l-6 18M58 52v20M58 52l6 18", p2.a, 2.6) + at$1(-10, 70, 1, rect$2(-48, -9, 96, 18, p2.paper, 9) + rect$2(-6, -11, 12, 22, p2.c, 3), -6),
  trophy: (p2, id) => halo(0, -10, 105, p2, id, 0.6) + path$2("M-34 -62H34C34 -14 22 14 0 18C-22 14 -34 -14 -34 -62Z", p2.a) + line$2("M-34 -52C-66 -56 -60 -12 -26 -12M34 -52C66 -56 60 -12 26 -12", p2.a, 7) + rect$2(-6, 16, 12, 26, p2.a) + path$2("M-26 58C-24 42 24 42 26 58Z", p2.a) + rect$2(-36, 56, 72, 20, p2.ink, 3) + star(0, -28, 17, p2.paper) + times$2(6, (i) => star([
    -78,
    -62,
    -84,
    80,
    64,
    86
  ][i], [
    -70,
    -20,
    26,
    -64,
    -18,
    30
  ][i], 5 + i % 3 * 2, p2.b)),
  sunrise: (p2, id) => medallion(id, halo(0, 0, 115, p2, id, 0.8) + circle$2(0, 14, 42, p2.a) + times$2(11, (i) => {
    let [a, b] = polar$1(52, 180 + i * 18), [c, d] = polar$1(i % 2 ? 64 : 76, 180 + i * 18);
    return line$2(`M${n$2(a)} ${n$2(b + 14)}L${n$2(c)} ${n$2(d + 14)}`, p2.b, 3.4);
  }) + path$2("M-150 40C-90 6 -40 34 0 20S90 -2 150 36V110H-150Z", p2.bg[1]) + path$2("M-150 62C-80 38 -20 66 40 48S120 44 150 58V110H-150Z", p2.bg[0]) + [
    -60,
    -46,
    50
  ].map((x, i) => line$2(`M${x} ${-52 + i * 9}q6 -8 12 0q6 -8 12 0`, p2.paper, 2.4)).join("")),
  teacup: (p2, id) => halo(0, 10, 95, p2, id, 0.5) + path$2("M-46 0H40C40 40 26 58 -3 58C-32 58 -46 40 -46 0Z", p2.paper) + '<ellipse cx="-3" cy="0" rx="43" ry="9" fill="#8a4b20"/>' + line$2("M38 12C66 6 66 42 30 40", p2.paper, 7) + `<ellipse cx="-3" cy="64" rx="60" ry="9" fill="${p2.b}"/>` + line$2("M-20 -16C-30 -32 -10 -40 -20 -58M-2 -16C-12 -32 8 -40 -2 -58M16 -16C6 -32 26 -40 16 -58", p2.glow, 3.4, 'opacity=".8"') + heart(-4, 28, 0.6, p2.c),
  night: (p2, id) => halo(10, -30, 95, p2, id, 0.5) + crescent(6, -34, 44, p2.a, -30) + times$2(9, (i) => star([
    -80,
    -56,
    -70,
    62,
    84,
    70,
    -30,
    36,
    -88
  ][i], [
    -70,
    -30,
    12,
    -76,
    -30,
    6,
    -84,
    20,
    -26
  ][i], 3 + i % 3 * 2.4, p2.b, 4, 0.3)) + cloud(-34, 38, 1.15, p2.paper) + cloud(46, 58, 0.95, p2.paper),
  bouquet: (p2) => times$2(5, (i) => line$2(`M0 60L${-52 + i * 26} ${-8 - i % 2 * 14}`, "#3a8f55", 3)) + leafShape$1(-30, 40, 0.8, -46, "#3aa35b", p2.b) + leafShape$1(30, 40, 0.8, 46, "#2f8a4b", p2.b) + rose(-52, -14, 1, p2) + rose(52, -14, 1, p2) + rose(-26, -42, 1.05, p2) + rose(26, -42, 1.05, p2) + rose(0, -8, 1.3, p2) + blossom$1(-2, -72, 14, p2.b, p2.a) + path$2("M-34 18L34 18L12 86H-12Z", p2.paper) + path$2("M-34 18C-14 28 14 28 34 18L24 48C8 40 -8 40 -24 48Z", p2.b) + path$2("M0 52C-24 40 -26 64 0 56C26 64 24 40 0 52Z", p2.c),
  menorah: (p2, id) => halo(0, -50, 100, p2, id, 0.55) + times$2(4, (i) => {
    let r = 18 + i * 18;
    return line$2(`M${-r} -30V-12A${r} ${r} 0 0 0 ${r} -12V-30`, p2.a, 5);
  }) + rect$2(-3, -44, 6, 112, p2.a, 2) + path$2("M-34 80C-30 62 30 62 34 80Z", p2.a) + times$2(9, (i) => {
    let x = -72 + i * 18, y = i === 4 ? -46 : -32;
    return rect$2(x - 3.4, y - 22, 6.8, 22, p2.paper, 1) + at$1(x, y - 22, 0.46, `<g class="flame">${path$2("M0 0C-13 -10 -10 -24 0 -42C10 -24 13 -10 0 0Z", p2.glow)}</g>`);
  }) + at$1(64, 70, 0.5, path$2("M-22 -30H22V6L0 34L-22 6Z", p2.b) + rect$2(-4, -50, 8, 22, p2.b, 3) + star(0, -10, 11, p2.ink, 6, 0.58)),
  redlanterns: (p2) => line$2("M-100 -96C-50 -78 50 -78 100 -96", "#5d2a1a", 6) + roundLantern(-56, -8, 0.95, p2) + roundLantern(56, -8, 0.95, p2) + roundLantern(0, 20, 1.2, p2) + times$2(11, (i) => blossom$1([
    -92,
    -78,
    -40,
    -22,
    22,
    40,
    78,
    92,
    -66,
    66,
    0
  ][i], [
    -88,
    -74,
    -86,
    -72,
    -72,
    -86,
    -74,
    -88,
    -92,
    -92,
    -80
  ][i], 7 + i % 3, "#ffc2d1", p2.a)),
  sprouts: (p2, id) => halo(0, 0, 100, p2, id, 0.35) + `<ellipse cx="0" cy="58" rx="54" ry="14" fill="${p2.c}"/>` + times$2(25, (i) => line$2(`M${-46 + i * 3.8} 54Q${-48 + i * 4} 10 ${-56 + i * 4.6 + i % 3 * 3} ${-26 - i % 4 * 8}`, i % 2 ? "#4fae4a" : "#7cc95a", 3)) + path$2("M-54 58C-50 76 50 76 54 58Z", p2.c) + rect$2(-50, 26, 100, 9, p2.a, 3) + path$2("M0 30C-24 16 -26 44 0 34C26 44 24 16 0 30Z", p2.a) + at$1(-80, 62, 0.6, circle$2(0, 0, 18, "#d8232f") + line$2("M0 -18q4 -10 10 -10", "#4fae4a", 4)) + at$1(80, 56, 0.72, circle$2(0, 0, 28, p2.paper, 'opacity=".45"') + path$2("M-12 2C-4 -10 10 -8 14 2C10 12 -4 14 -12 2ZM-12 2l-10 -8v16Z", "#ff7a2e")),
  feast: (p2, id) => halo(0, 0, 100, p2, id, 0.4) + at$1(0, 38, 1, pumpkin(0, 0, 1, "#f08a24", "#5d8f3a")) + at$1(-60, 58, 1, pumpkin(0, 0, 0.55, "#e0702a", "#5d8f3a")) + at$1(60, 60, 1, pumpkin(0, 0, 0.5, "#f4b13c", "#5d8f3a")) + times$2(8, (i) => leafShape$1(-84 + i * 24, -20 - Math.abs(3.5 - i) * -13, 0.62, -60 + i * 17, [
    "#c5402a",
    "#e6a63a",
    "#d9691e",
    "#8c3b1c"
  ][i % 4], p2.glow)),
  jackolantern: (p2, id) => halo(0, 20, 105, p2, id, 0.45) + circle$2(48, -58, 26, p2.glow) + at$1(0, 30, 1.25, pumpkin(0, 0, 1, p2.a, "#5d8f3a") + path$2("M-26 -12L-12 -12L-18 -26ZM26 -12L12 -12L18 -26ZM-5 0L5 0L0 -10ZM-34 8C-18 28 18 28 34 8L26 12L20 8L12 15L4 10L-4 15L-12 10L-20 15L-26 10Z", p2.glow)) + [
    [
      -58,
      -62,
      0.9
    ],
    [
      -20,
      -84,
      0.6
    ],
    [
      74,
      -20,
      0.6
    ]
  ].map(([x, y, s]) => at$1(x, y, s, path$2("M0 0C-6 -12 -18 -14 -30 -8C-24 -4 -22 2 -22 8C-14 4 -8 6 -4 10L0 14L4 10C8 6 14 4 22 8C22 2 24 -4 30 -8C18 -14 6 -12 0 0Z", "#0c0616"))).join(""),
  cross: (p2, id) => medallion(id, halo(0, -20, 110, p2, id, 0.75) + times$2(16, (i) => {
    let [a, b] = polar$1(46, i * 22.5), [c, d] = polar$1(i % 2 ? 72 : 92, i * 22.5);
    return line$2(`M${n$2(a)} ${n$2(b - 20)}L${n$2(c)} ${n$2(d - 20)}`, p2.b, 1.8, 'opacity=".7"');
  }) + rect$2(-7, -78, 14, 140, p2.paper, 2) + rect$2(-38, -44, 76, 14, p2.paper, 2) + path$2("M-110 62C-60 40 60 40 110 62V110H-110Z", p2.bg[1]) + times$2(5, (i) => at$1(-60 + i * 30, 66, 0.4, lily(p2), (i - 2) * 12))),
  palms: (p2, id) => halo(0, 0, 100, p2, id, 0.45) + [-34, 34].map((r) => at$1(0, 78, 1, line$2("M0 0Q-4 -80 0 -158", "#3a8f55", 4) + times$2(16, (i) => line$2(`M0 ${-20 - i * 8.6}q${22 - i * 0.7} -4 ${34 - i * 1.6} -22M0 ${-20 - i * 8.6}q${-22 + i * 0.7} -4 ${-34 + i * 1.6} -22`, i % 2 ? "#57b06c" : "#3f9a58", 4)), r)).join("") + rect$2(-5, -30, 10, 80, p2.a, 2) + rect$2(-26, -10, 52, 10, p2.a, 2),
  dove: (p2, id) => halo(0, -10, 110, p2, id, 0.7) + times$2(14, (i) => {
    let [a, b] = polar$1(58, i * 25.7), [c, d] = polar$1(i % 2 ? 78 : 94, i * 25.7);
    return line$2(`M${n$2(a)} ${n$2(b - 10)}L${n$2(c)} ${n$2(d - 10)}`, p2.a, 2.2, 'opacity=".7"');
  }) + at$1(0, -8, 1.3, dove(p2)) + times$2(7, (i) => at$1(-66 + i * 22, 78 - Math.abs(3 - i) * 4, 0.5, `<g class="flame">${path$2("M0 0C-13 -10 -10 -24 0 -42C10 -24 13 -10 0 0Z", p2.c)}${path$2("M0 -2C-7 -9 -5 -18 0 -30C5 -18 7 -9 0 -2Z", p2.b)}</g>`)),
  candles: (p2, id) => halo(0, -30, 105, p2, id, 0.65) + [
    [-54, 46],
    [-27, 74],
    [0, 96],
    [27, 66],
    [54, 40]
  ].map(([x, h], i) => rect$2(x - 10, 80 - h, 20, h, i % 2 ? p2.b : p2.paper, 3) + line$2(`M${x} ${80 - h}v-6`, p2.ink, 2) + flame(x, 76 - h, 0.52, p2)).join("") + rect$2(-78, 78, 156, 8, p2.a, 3) + times$2(7, (i) => blossom$1(-72 + i * 24, 88, 9, p2.c, p2.b)),
  prayerflags: (p2) => mountain(-46, 150, 118, 86, p2.bg[1], "#f4f8ff") + mountain(52, 160, 142, 86, p2.bg[2], "#f4f8ff") + line$2("M-110 -70C-50 -34 40 -34 110 -84", p2.paper, 1.6) + line$2("M-110 -20C-50 14 40 14 110 -34", p2.paper, 1.6) + times$2(18, (i) => {
    let row = i < 9 ? 0 : 1, k = i % 9;
    return path$2(`M${-92 + k * 22} ${n$2((row ? -14 : -64) + Math.sin((k + 0.6) / 9 * Math.PI) * 25 - (k > 5 ? (k - 5) * 3 : 0))}h17l-1 21q-8 -4 -16 1Z`, [
      "#2f6fd0",
      "#ffffff",
      "#d8343f",
      "#2f9a52",
      "#f2c230"
    ][k % 5]);
  }),
  women: (p2, id) => halo(0, -6, 100, p2, id, 0.4) + [
    [
      "#8d5a3a",
      p2.a,
      -44
    ],
    [
      "#e0a981",
      p2.c,
      0
    ],
    [
      "#5f3a26",
      p2.b,
      44
    ]
  ].map(([skin, robe, x], i) => at$1(x, 24 + (i === 1 ? -8 : 0), 1.3, circle$2(0, -47, 16, [
    "#1f1420",
    "#4a2316",
    "#120d14"
  ][i]) + circle$2(0, -43, 11.5, skin) + rect$2(-4, -36, 8, 12, skin) + path$2("M-24 42C-26 -10 -16 -26 0 -26C16 -26 26 -10 24 42Z", robe))).join("") + times$2(7, (i) => blossom$1(-84 + i * 28, 80, 11, p2.paper, p2.a)),
  earth: (p2, id) => halo(0, 0, 105, p2, id, 0.35) + circle$2(0, -4, 56, "#2a86c8") + path$2("M-40 -36C-22 -52 -4 -44 -8 -30C-12 -18 -26 -20 -28 -6C-30 8 -46 4 -52 -8C-54 -18 -48 -28 -40 -36ZM8 -14C26 -24 44 -18 50 -2C50 16 34 34 20 40C10 30 16 18 6 10C-4 2 -4 -8 8 -14ZM-30 22C-20 16 -8 24 -12 34C-16 42 -26 38 -34 34Z", "#58b368") + leafShape$1(-6, -56, 0.8, -26, "#3aa35b", p2.b) + leafShape$1(4, -56, 0.9, 24, "#57b06c", p2.b) + path$2("M-80 62C-58 34 -30 58 0 62C30 58 58 34 80 62C60 84 24 88 0 82C-24 88 -60 84 -80 62Z", p2.b),
  yoga: (p2, id) => halo(0, -20, 110, p2, id, 0.75) + circle$2(0, -20, 62, p2.a, 'opacity=".5"') + circle$2(0, -52, 15, p2.ink) + path$2("M-10 -34C-20 -28 -22 0 -16 28H16C22 0 20 -28 10 -34Z", p2.ink) + line$2("M-16 -24C-40 -6 -52 14 -58 32M16 -24C40 -6 52 14 58 32", p2.ink, 9) + path$2("M-66 44C-60 24 -30 22 0 26C30 22 60 24 66 44C50 58 20 48 0 48C-20 48 -50 58 -66 44Z", p2.ink) + at$1(0, 88, 0.42, lotusFlower(p2)),
  book: (p2, id) => halo(0, 0, 100, p2, id, 0.45) + path$2("M0 30C-24 12 -56 10 -86 18V-46C-56 -54 -24 -50 0 -34C24 -50 56 -54 86 -46V18C56 10 24 12 0 30Z", p2.paper) + line$2("M0 -34V30M-70 -32C-50 -36 -30 -34 -14 -26M-70 -16C-50 -20 -30 -18 -14 -10M70 -32C50 -36 30 -34 14 -26M70 -16C50 -20 30 -18 14 -10", p2.a, 2.6) + path$2("M0 38C-24 20 -56 18 -90 26V18C-56 10 -24 12 0 30C24 12 56 10 90 18V26C56 18 24 20 0 38Z", p2.c) + at$1(40, 62, 1, rect$2(-50, -6, 84, 12, p2.a) + path$2("M34 -6L52 0L34 6Z", "#f4d9b0") + path$2("M46 -2L52 0L46 2Z", p2.ink) + rect$2(-60, -6, 12, 12, p2.c, 3), -8) + at$1(-50, 66, 0.66, circle$2(0, 0, 18, "#d8232f") + line$2("M0 -16q4 -10 10 -10", "#4fae4a", 4)),
  spinningwheel: (p2, id) => halo(0, 0, 100, p2, id, 0.4) + rect$2(-88, 58, 176, 9, "#8d5423", 3) + rect$2(-46, 0, 8, 60, "#8d5423") + rect$2(52, 26, 8, 34, "#8d5423") + at$1(-42, 0, 1, circle$2(0, 0, 44, "none", 'stroke="#a8672d" stroke-width="7"') + times$2(8, (i) => {
    let [x, y] = polar$1(42, i * 45);
    return line$2(`M0 0L${n$2(x)} ${n$2(y)}`, "#a8672d", 3.4);
  }) + circle$2(0, 0, 7, p2.a)) + line$2("M-42 -44L56 22M-42 44L56 30", p2.paper, 1.6) + rect$2(40, 21, 32, 8, p2.paper, 4) + at$1(52, -52, 0.8, circle$2(-15, 0, 12, "none", `stroke="${p2.paper}" stroke-width="4"`) + circle$2(15, 0, 12, "none", `stroke="${p2.paper}" stroke-width="4"`) + line$2("M-3 0q3 -3 6 0M-27 -2l-12 -4M27 -2l12 -4", p2.paper, 4)),
  constitution: (p2, id) => halo(0, 0, 100, p2, id, 0.4) + rect$2(-50, -64, 100, 128, "#6b1f1f", 5) + rect$2(-43, -57, 86, 114, "none", 3, `stroke="${p2.a}" stroke-width="2"`) + at$1(0, -14, 1, chakra(26, p2.a)) + rect$2(-28, 28, 56, 5, p2.a, 2) + rect$2(-18, 40, 36, 4, p2.a, 2) + rect$2(-90, 72, 180, 8, p2.a, 3),
  salute: (p2, id) => halo(0, -10, 105, p2, id, 0.4) + mountain(0, 220, 100, 86, p2.bg[1], "#fff") + line$2("M0 86V-88", p2.paper, 4) + [
    [-88, "#ff9a2e"],
    [-68, "#fff"],
    [-48, "#1f9a4d"]
  ].map(([y, c]) => path$2(`M2 ${y}c24 -8 46 10 72 0v20c-26 10 -48 -8 -72 0Z`, c)).join("") + at$1(38, -58, 1, chakra(8, "#1a3a9c")) + [-44, 44].map((x) => at$1(x, 78, 0.92, circle$2(0, -46, 10, p2.ink) + path$2("M-15 20C-15 -20 -12 -34 0 -34C12 -34 15 -20 15 20Z", p2.ink) + line$2(x < 0 ? "M10 -26L22 -36L8 -48" : "M-10 -26L-22 -36L-8 -48", p2.ink, 6))).join(""),
  children: (p2, id) => medallion(id, cloud(-60, -66, 0.7, p2.paper) + balloon(-60, -24, 0.7, p2.c, p2.paper) + balloon(62, -40, 0.8, p2.a, p2.paper) + [
    -54,
    -18,
    18,
    54
  ].map((x, i) => at$1(x, 62 - i % 2 * 8, 0.92, circle$2(0, -38, 13, [
    "#8d5a3a",
    "#e0a981",
    "#c98a5e",
    "#5f3a26"
  ][i]) + path$2("M-14 -42C-14 -56 14 -56 14 -42C6 -48 -6 -48 -14 -42Z", "#22161c") + path$2("M-14 14L-10 -24H10L14 14Z", [
    p2.a,
    p2.b,
    p2.c,
    "#4fae4a"
  ][i]) + line$2("M-10 -20L-22 -34M10 -20L22 -34", [
    "#8d5a3a",
    "#e0a981",
    "#c98a5e",
    "#5f3a26"
  ][i], 5) + line$2("M-5 14V28M5 14V28", p2.ink, 5))).join("") + path$2("M-150 86C-60 74 60 74 150 86V120H-150Z", "#4fae4a")),
  atom: (p2, id) => halo(0, 0, 100, p2, id, 0.5) + [
    0,
    60,
    120
  ].map((r) => `<ellipse cx="0" cy="0" rx="88" ry="32" fill="none" stroke="${p2.a}" stroke-width="3" transform="rotate(${r})"/>`).join("") + circle$2(0, 0, 13, p2.c) + [
    [88, 0],
    [-44, 76],
    [-44, -76]
  ].map(([x, y]) => circle$2(x, y, 7, p2.b)).join("") + line$2("M-100 88L-20 88L0 66L24 88L104 88", p2.paper, 3),
  ribbon: (p2, id) => halo(0, 0, 105, p2, id, 0.4) + path$2("M-8 -78C-50 -78 -42 -26 0 18L44 82L66 66L22 4C-14 -40 -12 -58 0 -58C12 -58 14 -40 -22 4L-66 66L-44 82L0 18C42 -26 50 -78 8 -78Z", p2.c) + path$2("M0 18L44 82L66 66L22 4C16 -4 10 -10 6 -16Z", p2.a) + heart(0, -22, 0.5, p2.paper),
  getwell: (p2, id) => halo(0, 0, 100, p2, id, 0.5) + path$2("M-30 -4H30L38 80H-38Z", p2.b) + rect$2(-34, -12, 68, 12, p2.a, 5) + times$2(5, (i) => line$2(`M${-20 + i * 10} -10L${-48 + i * 24} -52`, "#3a8f55", 3)) + times$2(5, (i) => i % 2 ? blossom$1(-48 + i * 24, -58, 18, p2.paper, p2.a, 7) : blossom$1(-48 + i * 24, -56, 20, p2.c, p2.b)) + heart(0, 40, 0.9, p2.c),
  confetti: (p2, id) => halo(0, -10, 105, p2, id, 0.5) + burst(-52, -44, 42, p2.a, p2.b) + burst(50, -56, 46, p2.c, p2.a) + burst(0, 6, 56, p2.b, p2.c, 20) + burst(-66, 40, 24, p2.c, p2.b, 12) + burst(68, 34, 28, p2.a, p2.c, 12) + skyline(p2),
  rosebud: (p2, id) => halo(0, -20, 105, p2, id, 0.5) + line$2("M0 84C-4 50 4 24 0 -6", "#3a8f55", 6) + leafShape$1(-4, 46, 0.95, -58, "#3aa35b", p2.b) + leafShape$1(4, 30, 0.95, 58, "#2f8a4b", p2.b) + path$2("M-46 -48C-56 -8 -30 16 0 16C30 16 56 -8 46 -48C30 -34 18 -34 0 -40C-18 -34 -30 -34 -46 -48Z", "#c4122f") + path$2("M-34 -62C-46 -22 -26 6 0 8C26 6 46 -22 34 -62C22 -50 -22 -50 -34 -62Z", "#e0213f") + path$2("M-46 -48C-30 -50 -6 -26 0 16C-30 16 -56 -8 -46 -48Z", "#d41a38") + path$2("M46 -48C30 -50 6 -26 0 16C30 16 56 -8 46 -48Z", "#b40f2a") + '<ellipse cx="0" cy="-60" rx="34" ry="14" fill="#f0476a"/><ellipse cx="0" cy="-60" rx="24" ry="9" fill="#c4122f"/>' + line$2("M-14 -60C-10 -68 12 -68 13 -60C12 -54 -4 -54 -4 -60", "#ff8ba3", 2.6) + path$2("M-22 10C-14 22 14 22 22 10C14 14 -14 14 -22 10Z", "#2f8a4b") + heart(-66, -40, 0.7, p2.b, -14) + heart(64, -58, 0.85, p2.a, 14) + heart(70, 24, 0.5, p2.b, 10) + heart(-70, 34, 0.5, p2.a, -10),
  chocolate: (p2, id) => halo(0, 0, 100, p2, id, 0.45) + at$1(-6, 0, 1, rect$2(-50, -72, 100, 104, "#6b3a22", 6) + times$2(12, (i) => rect$2(-44 + i % 3 * 30, -66 + Math.floor(i / 3) * 24, 27, 21, "#87492b", 3) + rect$2(-40 + i % 3 * 30, -62 + Math.floor(i / 3) * 24, 19, 5, "#a9643f", 2)) + path$2("M-56 14L-40 24L-24 12L-8 24L8 12L24 24L40 12L56 24V80H-56Z", p2.c) + path$2("M-56 40H56V56H-56Z", p2.a) + heart(0, 50, 0.8, p2.paper), -10) + at$1(66, 52, 0.95, circle$2(0, 0, 21, "#5a2f1b") + path$2("M-20 -6C-10 -30 12 -28 20 -4C10 4 -8 -8 -20 -6Z", "#8a4d2d") + line$2("M-10 -12L6 -16M-6 -4L12 -8", p2.paper, 2)) + heart(62, -46, 0.8, p2.a, 12) + heart(-76, -52, 0.55, p2.b, -14),
  teddy: (p2, id) => halo(0, -6, 105, p2, id, 0.5) + circle$2(-34, -66, 16, "#a86a3d") + circle$2(34, -66, 16, "#a86a3d") + circle$2(-34, -66, 8, "#e2b184") + circle$2(34, -66, 8, "#e2b184") + '<ellipse cx="0" cy="38" rx="42" ry="44" fill="#a86a3d"/><ellipse cx="0" cy="42" rx="26" ry="30" fill="#e2b184"/>' + at$1(-46, 24, 1, '<ellipse cx="0" cy="0" rx="13" ry="27" fill="#95592f"/>', 34) + at$1(46, 24, 1, '<ellipse cx="0" cy="0" rx="13" ry="27" fill="#95592f"/>', -34) + circle$2(-30, 72, 17, "#95592f") + circle$2(30, 72, 17, "#95592f") + circle$2(-30, 73, 9, "#e2b184") + circle$2(30, 73, 9, "#e2b184") + circle$2(0, -40, 42, "#b8794a") + '<ellipse cx="0" cy="-27" rx="19" ry="15" fill="#f0cda6"/>' + circle$2(-15, -48, 4.4, "#2a1510") + circle$2(15, -48, 4.4, "#2a1510") + '<ellipse cx="0" cy="-34" rx="6.4" ry="4.6" fill="#2a1510"/>' + line$2("M0 -29V-24M-8 -22C-4 -17 4 -17 8 -22", "#2a1510", 2.2) + heart(0, 30, 1.5, p2.c),
  promise: (p2, id) => halo(0, 0, 105, p2, id, 0.5) + line$2("M0 0C-22 -44 -78 -34 -78 0C-78 34 -22 44 0 0C22 -44 78 -34 78 0C78 34 22 44 0 0Z", p2.a, 13) + line$2("M0 0C-22 -44 -78 -34 -78 0C-78 34 -22 44 0 0", p2.b, 5) + heart(-42, 4, 1.15, p2.c) + heart(42, 4, 1.15, p2.c) + times$2(5, (i) => rose(-60 + i * 30, 72 + i % 2 * 5, 0.6, p2)) + star(-52, -66, 7, p2.b) + star(0, -76, 10, p2.a) + star(54, -66, 7, p2.b),
  hug: (p2, id) => halo(0, -10, 108, p2, id, 0.5) + at$1(-21, 40, 1.42, path$2("M-24 28C-26 -20 -14 -36 4 -36C20 -34 24 -14 22 28Z", p2.a) + circle$2(4, -50, 15, "#c98a5e") + path$2("M-12 -50C-14 -72 20 -72 20 -54C10 -60 0 -60 -12 -50Z", "#2b1a16")) + at$1(21, 44, 1.36, path$2("M24 28C26 -20 14 -36 -4 -36C-20 -34 -24 -14 -22 28Z", p2.c) + circle$2(-2, -50, 15, "#8d5a3a") + path$2("M14 -44C20 -74 -20 -76 -18 -56C-6 -62 6 -60 14 -44Z", "#170f12")) + line$2("M50 14C34 46 -2 44 -34 30", p2.paper, 17) + line$2("M50 14C34 46 -2 44 -34 30", p2.c, 13) + circle$2(-36, 29, 7.5, "#8d5a3a") + line$2("M-50 6C-44 26 -20 22 26 4", p2.paper, 17) + line$2("M-50 6C-44 26 -20 22 26 4", p2.a, 13) + circle$2(28, 3, 7.5, "#c98a5e") + heart(0, -72, 0.95, p2.b) + heart(-70, -46, 0.5, p2.a, -14) + heart(70, -46, 0.5, p2.a, 14),
  lips: (p2, id) => halo(0, 0, 105, p2, id, 0.5) + path$2("M-82 -4C-54 -44 -22 -52 0 -32C22 -52 54 -44 82 -4C52 -14 24 -16 0 -8C-24 -16 -52 -14 -82 -4Z", "#e0213f") + path$2("M-82 -4C-54 44 -24 56 0 56C24 56 54 44 82 -4C52 14 24 18 0 12C-24 18 -52 14 -82 -4Z", "#e0213f") + path$2("M-82 -4C-52 -14 -24 -16 0 -8C24 -16 52 -14 82 -4C52 14 24 18 0 12C-24 18 -52 14 -82 -4Z", "#5b0f22") + line$2("M-34 34C-18 42 18 42 34 34", p2.paper, 4, 'opacity=".6"') + heart(-62, -62, 0.7, p2.b, -16) + heart(4, -78, 0.9, p2.c) + heart(66, -60, 0.7, p2.b, 16) + heart(60, 66, 0.55, p2.c, 10) + heart(-60, 66, 0.55, p2.c, -10),
  shamrock: (p2, id) => halo(0, -10, 105, p2, id, 0.5) + line$2("M0 6C4 40 -4 60 -18 80", "#2f8a4b", 8) + times$2(3, (i) => at$1(0, -4, 1, at$1(0, -34, 2.1, path$2("M0 18C-30 -2 -22 -26 -8 -24C-3 -23 0 -19 0 -15C0 -19 3 -23 8 -24C22 -26 30 -2 0 18Z", "#43b36b")) + line$2("M0 -6V-58", "#2f8a4b", 2.4), i * 120)) + star(-70, -58, 8, p2.a) + star(72, -40, 10, p2.b) + star(64, 48, 7, p2.a) + star(-70, 40, 6, p2.b),
  poppy: (p2, id) => halo(0, -20, 100, p2, id, 0.35) + line$2("M0 84C-6 50 6 30 0 0", "#4c8a57", 5) + leafShape$1(-2, 56, 0.8, -60, "#4c8a57", p2.b) + path$2("M0 -20C-64 -88 -92 -20 -46 6C-26 16 -10 4 0 -20Z", "#c5202e") + path$2("M0 -20C64 -88 92 -20 46 6C26 16 10 4 0 -20Z", "#d62b38") + path$2("M0 -20C-52 -10 -44 44 0 38C44 44 52 -10 0 -20Z", "#b41726") + path$2("M0 -20C-44 -40 -34 -92 0 -84C34 -92 44 -40 0 -20Z", "#e03c46") + circle$2(0, -18, 15, "#1b1418") + times$2(10, (i) => {
    let [a, b] = polar$1(20, i * 36);
    return circle$2(a, b - 18, 2.2, "#e9c86a");
  })
};
function medallion(id, body) {
  return `<clipPath id="${id}c"><circle cx="0" cy="0" r="108"/></clipPath><g clip-path="url(#${id}c)">${body}</g>`;
}
function mandalaBase(p2) {
  return `<g transform="translate(0 62) scale(1.12 .36)">${mandala(p2)}</g>`;
}
function mandalaDots(p2) {
  return times$2(11, (i) => circle$2(-75 + i * 15, 94 + i % 2 * 4, 3, i % 2 ? p2.b : p2.a));
}
function mosque(p2) {
  let f = p2.bg[0];
  return dome(0, 62, 40, 58, f, p2.a) + dome(-46, 28, 48, 28, f, p2.a) + dome(46, 28, 48, 28, f, p2.a) + rect$2(-66, 40, 132, 46, f) + [-82, 82].map((x) => rect$2(x - 6, -14, 12, 100, f) + rect$2(x - 9, 4, 18, 5, f) + dome(x, 14, -14, 17, f, p2.a)).join("") + path$2("M-12 86V62a12 14 0 0 1 24 0V86Z", p2.a) + [-42, 42].map((x) => path$2(`M${x - 7} 78V64a7 9 0 0 1 14 0V78Z`, p2.a, 'opacity=".85"')).join("");
}
function redFort(p2) {
  let c = "#c4532f";
  return rect$2(-86, 56, 172, 30, c) + times$2(15, (i) => path$2(`M${-86 + i * 11.8} 56v-5a4 4 0 0 1 8 0v5Z`, c)) + [
    -86,
    -30,
    30,
    86
  ].map((x) => rect$2(x - 9, 38, 18, 48, "#a83f22") + dome(x, 16, 38, 14, "#fff3e0", p2.a)).join("") + path$2("M-12 86V66a12 12 0 0 1 24 0V86Z", "#5f1f10");
}
function dove(p2) {
  return path$2("M-46 10C-30 14 -18 6 -10 -4C-22 -18 -20 -40 -6 -54C0 -36 12 -24 22 -18C28 -30 44 -30 50 -20L62 -16L50 -10C46 14 22 28 -4 24C-20 30 -36 26 -46 10Z", p2.paper) + circle$2(44, -18, 2.2, p2.ink) + line$2("M-6 -2C4 8 16 10 26 4", p2.ink, 1.4, 'opacity=".35"');
}
function kalash(p2) {
  return at$1(0, 20, 0.86, times$2(5, (i) => leafShape$1(0, -26, 0.92, -56 + i * 28, i % 2 ? "#3aa35b" : "#2a8248", p2.b)) + path$2("M0 -92C16 -78 24 -58 18 -42C10 -30 -10 -30 -18 -42C-24 -58 -16 -78 0 -92Z", "#8a5a2b") + line$2("M-10 -78C-14 -64 -12 -50 -6 -40M8 -78C13 -64 11 -50 6 -40", "#b98246", 2.4) + path$2("M-26 -26H26L20 -14C50 0 54 40 24 58H-24C-54 40 -50 0 -20 -14Z", p2.a) + rect$2(-30, -32, 60, 9, p2.b, 4) + line$2("M-42 10C-20 20 20 20 42 10", p2.c, 5) + at$1(0, 46, 0.38, lotusFlower(p2, p2.c, p2.c)) + rect$2(-26, 56, 52, 8, p2.b, 3));
}
function snakeBoat(p2) {
  return at$1(0, -42, 1, path$2("M-96 6C-60 30 50 32 84 4C92 -4 94 -30 86 -48C84 -30 78 -14 62 -6C30 8 -50 8 -96 6Z", "#4a2814") + line$2("M-84 9C-40 20 40 20 72 2", p2.a, 2.6) + times$2(8, (i) => at$1(-60 + i * 15, 4, 0.34, circle$2(0, -30, 12, "#8d5a3a") + rect$2(-12, -20, 24, 26, i % 2 ? p2.paper : p2.a, 6)) + line$2(`M${-56 + i * 15} -2L${-68 + i * 15} 26`, "#e2b36a", 2)) + at$1(10, -26, 1, line$2("M0 24V-14", p2.a, 2) + path$2("M-22 -14C-18 -34 18 -34 22 -14Z", p2.c) + times$2(5, (i) => circle$2(-20 + i * 10, -12, 2.4, p2.a))));
}
function drum(p2) {
  return path$2("M-46 -26C-20 -16 20 -16 46 -26V26C20 16 -20 16 -46 26Z", p2.c) + `<ellipse cx="-46" cy="0" rx="11" ry="27" fill="${p2.paper}"/><ellipse cx="46" cy="0" rx="11" ry="27" fill="${p2.paper}"/>` + line$2("M-42 -24L-14 18L14 -18L42 24M-42 24L-14 -18L14 18L42 -24", p2.a, 2.6);
}
function basket(p2) {
  return times$2(5, (i) => circle$2(-28 + i * 14, -12 - i % 2 * 6, 11, [
    "#e8622c",
    "#f4c13a",
    "#d8343f",
    "#8bbf4a",
    "#e8622c"
  ][i])) + path$2("M-46 -8H46C42 22 24 30 0 30C-24 30 -42 22 -46 -8Z", "#b97a35") + line$2("M-44 2H44M-40 12H40M-30 22H30", "#8a5420", 2.4) + line$2("M-20 -16L-34 -58M20 -16L34 -58", "#6f9c3a", 5) + rect$2(-50, -13, 100, 8, p2.a, 4);
}
function cloud(x, y, s, fill) {
  return at$1(x, y, s, path$2("M-44 14C-60 14 -60 -8 -42 -8C-40 -28 -12 -32 -4 -16C8 -26 30 -20 30 -4C50 -8 54 14 38 14Z", fill, 'opacity=".92"'));
}
function cake(p2) {
  return rect$2(-56, -34, 112, 34, p2.c, 6) + rect$2(-40, -62, 80, 30, p2.paper, 6) + path$2("M-56 -28C-48 -14 -40 -14 -34 -26C-28 -12 -18 -12 -12 -26C-6 -12 6 -12 12 -26C18 -12 28 -12 34 -26C40 -14 48 -14 56 -28V-34H-56Z", p2.b) + times$2(3, (i) => rect$2(-24 + i * 21, -84, 6, 22, [
    p2.a,
    p2.c,
    p2.b
  ][i], 2) + at$1(-21 + i * 21, -84, 0.42, `<g class="flame">${path$2("M0 0C-13 -10 -10 -24 0 -42C10 -24 13 -10 0 0Z", p2.glow)}</g>`)) + rect$2(-68, 0, 136, 7, p2.a, 3);
}
function rose(x, y, s, p2) {
  return at$1(x, y, s, circle$2(0, 0, 19, p2.c) + circle$2(-6, -5, 12, p2.a, 'opacity=".55"') + path$2("M-8 -8C0 -18 14 -10 10 0C6 10 -8 8 -7 -1C-6 -8 4 -8 3 -1", "none", `stroke="${p2.paper}" stroke-width="2.4" stroke-linecap="round" opacity=".85"`) + line$2("M-17 6C-10 16 10 16 17 6", p2.paper, 2, 'opacity=".5"'));
}
function tree2(p2) {
  return rect$2(-5, -40, 10, 40, "#8d5423", 2) + circle$2(0, -62, 30, "#3a9a58") + circle$2(-14, -50, 20, "#2f8a4b") + circle$2(12, -74, 14, "#57b06c") + circle$2(8, -54, 3, p2.c) + circle$2(-10, -68, 3, p2.c);
}
function pumpkin(x, y, s, fill, stem) {
  return at$1(x, y, s, path$2("M-4 -34C-6 -46 0 -52 8 -54L12 -46C6 -44 5 -40 6 -34Z", stem) + `<ellipse cx="-26" cy="0" rx="26" ry="32" fill="${fill}"/><ellipse cx="26" cy="0" rx="26" ry="32" fill="${fill}"/><ellipse cx="0" cy="0" rx="26" ry="35" fill="${fill}"/>` + line$2("M-14 -30C-24 -12 -24 14 -14 31M14 -30C24 -12 24 14 14 31M-38 -26C-46 -10 -46 12 -38 26M38 -26C46 -10 46 12 38 26", "#000000", 2, 'opacity=".16"'));
}
function lily(p2) {
  return line$2("M0 0V-40", "#3a8f55", 5) + at$1(0, -40, 1, path$2("M0 0C-14 -14 -30 -40 -34 -58C-18 -56 -8 -48 0 -38C8 -48 18 -56 34 -58C30 -40 14 -14 0 0Z", p2.paper) + path$2("M0 -4C-8 -24 -6 -52 0 -66C6 -52 8 -24 0 -4Z", "#ffffff") + line$2("M0 -20V-44", p2.a, 3));
}
function skyline(p2) {
  return times$2(11, (i) => {
    let h = [
      34,
      52,
      28,
      64,
      44,
      78,
      40,
      58,
      30,
      50,
      36
    ][i], x = -110 + i * 20;
    return rect$2(x, 86 - h, 19, h, p2.bg[0]) + times$2(Math.floor(h / 13), (k) => (i * 7 + k * 3) % 4 ? rect$2(x + 4 + k * 5 % 8, 91 - h + k * 12, 3.4, 5, p2.b, 0, 'opacity=".8"') : "");
  });
}
var ornaments = {
  marigoldHead: marigoldHead$2,
  leafShape: leafShape$1,
  blossom: blossom$1,
  star,
  petalRing,
  polar: polar$1,
  n: n$2,
  times: times$2,
  circle: circle$2,
  line: line$2,
  path: path$2,
  rect: rect$2,
  at: at$1
}, { circle: circle$1, line: line$1, path: path$1, rect: rect$1, at, times: times$1, marigoldHead: marigoldHead$1, n: n$1 } = ornaments, INK = "#2b1a2f", oval = (x, y, rx, ry, fill, extra = "") => `<ellipse cx="${n$1(x)}" cy="${n$1(y)}" rx="${n$1(rx)}" ry="${n$1(ry)}" fill="${fill}" ${extra}/>`, eye = (x, y, r, lid, skin, look = [0, 0]) => lid >= 1 ? line$1(`M${n$1(x - r)} ${n$1(y)}Q${n$1(x)} ${n$1(y + r * 0.8)} ${n$1(x + r)} ${n$1(y)}`, INK, 3.4) : circle$1(x, y, r, "#ffffff", `stroke="${INK}" stroke-width="2.6"`) + circle$1(x + look[0], y + look[1], r * 0.5, INK) + circle$1(x + look[0] - r * 0.16, y + look[1] - r * 0.18, r * 0.15, "#ffffff") + (lid > 0 ? path$1(`M${n$1(x - r - 1.6)} ${n$1(y - r - 2)}H${n$1(x + r + 1.6)}V${n$1(y - r + lid * 2 * r)}H${n$1(x - r - 1.6)}Z`, skin) + line$1(`M${n$1(x - r)} ${n$1(y - r + lid * 2 * r)}H${n$1(x + r)}`, INK, 3) : ""), brow = (x, y, w, tilt) => line$1(`M${n$1(x - w)} ${n$1(y + tilt)}Q${n$1(x)} ${n$1(y - 5)} ${n$1(x + w)} ${n$1(y - tilt)}`, INK, 4.6), CHARACTERS = {
  "meme-cat": () => {
    let f = "#f0a04b", d = "#cf7527", cream = "#fff1da";
    return path$1("M58 88C100 84 104 40 82 28C76 26 74 34 78 40C86 56 76 70 54 72Z", d) + path$1("M-62 96C-66 40 -44 16 0 16C44 16 66 40 62 96Z", f) + path$1("M-30 96C-32 56 -20 44 0 44C20 44 32 56 30 96Z", cream) + path$1("M-58 -28L-62 -84L-24 -62Z", f) + path$1("M58 -28L62 -84L24 -62Z", f) + path$1("M-52 -46L-54 -70L-36 -60Z", "#ffb7b0") + path$1("M52 -46L54 -70L36 -60Z", "#ffb7b0") + oval(0, -20, 64, 50, f) + line$1("M0 -68V-54M-14 -66L-11 -54M14 -66L11 -54", d, 5) + line$1("M-62 -14L-46 -12M-60 0L-46 -4M62 -14L46 -12M60 0L46 -4", d, 5) + oval(-12, 6, 16, 13, cream) + oval(12, 6, 16, 13, cream) + eye(-25, -22, 14, 0.52, f, [3, 4]) + eye(25, -22, 14, 0.36, f, [3, 3]) + brow(-25, -42, 13, 0) + brow(26, -48, 13, -4) + path$1("M-6 -3H6L0 4Z", "#e0566b") + line$1("M-13 15Q0 7 13 15", INK, 3.4) + line$1("M-34 4L-72 0M-34 9L-70 14M34 4L72 0M34 9L70 14", "#ffffff", 2, 'opacity=".9"') + path$1("M-60 52C-40 40 0 48 34 62C44 68 36 80 24 76C-8 66 -34 68 -52 72Z", f, `stroke="${d}" stroke-width="3"`) + path$1("M60 50C40 40 6 54 -30 66C-42 72 -34 84 -22 80C6 70 34 66 54 70Z", f, `stroke="${d}" stroke-width="3"`) + line$1("M-26 72L-34 74M-24 77L-31 80", d, 2.6);
  },
  "meme-auntie": (p2) => {
    let skin = "#c98452", hair = "#2a1a22";
    return path$1("M-78 98C-76 52 -46 36 0 36C46 36 76 52 78 98Z", p2.c === "#ffffff" ? "#d8326d" : p2.c) + path$1("M-30 40C-20 66 30 88 70 70L78 98H-44C-50 74 -46 52 -30 40Z", "#ffffff", 'opacity=".16"') + line$1("M-30 40C-20 68 30 90 76 74", p2.b, 6) + rect$1(-13, 22, 26, 24, skin, 8) + circle$1(0, -70, 21, hair) + times$1(7, (i) => marigoldHead$1(-21 + i * 7, -56 - Math.abs(3 - i) * -1.6, 6, "#ffffff", "#f3e9d2")) + oval(0, -20, 49, 50, hair) + path$1("M-42 -18C-42 -52 -20 -58 0 -58C20 -58 42 -52 42 -18C42 14 22 34 0 34C-22 34 -42 14 -42 -18Z", skin) + path$1("M-43 -14C-42 -44 -22 -52 0 -58C-14 -44 -30 -36 -43 -14ZM43 -14C42 -44 22 -52 0 -58C14 -44 30 -36 43 -14Z", hair) + circle$1(0, -37, 4.4, "#d3203c") + eye(-18, -14, 11, 0.2, skin, [4, 1]) + eye(18, -14, 11, 0, skin, [4, 0]) + circle$1(-18, -14, 16, "none", `stroke="${INK}" stroke-width="3.4"`) + circle$1(18, -14, 16, "none", `stroke="${INK}" stroke-width="3.4"`) + line$1("M-3 -14Q0 -18 3 -14M-34 -16L-43 -20M34 -16L43 -20", INK, 3.4) + brow(-18, -34, 11, 0) + brow(18, -42, 11, -3) + line$1("M0 -6C5 2 4 6 -2 6", "#8d5330", 3) + path$1("M-13 16C-4 11 8 12 17 9C14 21 -4 25 -13 16Z", "#b3243f") + circle$1(-42, 6, 4.4, p2.a) + circle$1(42, 6, 4.4, p2.a) + path$1("M52 98C46 74 54 56 64 44L72 50C70 62 78 78 80 98Z", skin) + path$1("M62 48L58 16C58 9 67 9 68 16L73 48Z", skin) + rect$1(56, 66, 23, 5, p2.a, 2.5) + rect$1(56, 74, 23, 5, p2.b, 2.5);
  },
  "meme-pigeon": (p2) => {
    let g = "#8e9bb5", d = "#66738f";
    return path$1("M44 40C80 44 98 66 104 90C78 88 54 82 38 70Z", d) + path$1("M-46 96C-74 40 -34 4 4 4C48 4 72 50 50 96Z", g) + path$1("M4 30C38 24 60 46 56 78C34 80 6 66 4 30Z", d) + line$1("M20 44C32 46 42 54 46 64M18 56C28 58 36 64 40 72", g, 3) + path$1("M-38 26C-40 -4 -36 -20 -30 -34C-30 -66 24 -70 28 -34C30 -14 36 0 34 22C10 38 -18 38 -38 26Z", "#3f9e8f") + path$1("M-39 24C-18 36 12 36 34 20C34 26 36 30 38 34C14 50 -20 50 -40 36Z", "#a45fa8") + path$1("M-31 -26C-34 -72 32 -74 29 -26C22 -14 -24 -14 -31 -26Z", g) + eye(-14, -36, 11, 0.45, g, [-3, 2]) + eye(12, -36, 11, 0.45, g, [-3, 2]) + brow(-14, -54, 10, -3) + brow(12, -54, 10, 3) + path$1("M-13 -24C-8 -30 4 -30 9 -24C6 -10 -8 -8 -13 -24Z", "#f3a93c") + oval(-2, -26, 9, 4.4, "#ffffff") + path$1("M-26 -62C-16 -92 14 -92 24 -62C8 -68 -10 -68 -26 -62Z", p2.c) + circle$1(0, -87, 6, p2.a) + line$1("M-26 -62C-10 -68 8 -68 24 -62", p2.a, 4) + line$1("M-12 96V104M14 96V104", "#d9614e", 6);
  },
  "meme-sweet": (p2) => {
    let y = "#f2a72c", d = "#d4801a";
    return oval(0, 88, 74, 13, "#ffffff") + oval(0, 84, 74, 12, p2.a) + oval(0, 82, 58, 8, d) + circle$1(0, 16, 68, y) + times$1(34, (i) => {
      let a = i * 2.4, r = 12 + i * 37 % 52;
      return circle$1(Math.cos(a) * r, 16 + Math.sin(a) * r, 4 + i % 3, i % 2 ? "#f9c04f" : d, 'opacity=".8"');
    }) + path$1("M-22 -48C-14 -56 -4 -56 0 -48C6 -58 18 -56 22 -48C12 -40 -12 -40 -22 -48Z", "#8bbf4a") + oval(-12, -40, 5, 8, "#fff3d8", 'transform="rotate(30 -12 -40)"') + oval(14, -38, 5, 8, "#fff3d8", 'transform="rotate(-24 14 -38)"') + path$1("M-54 -8H54L50 4C48 22 14 24 8 4L4 0H-4L-8 4C-14 24 -48 22 -50 4Z", INK) + path$1("M-44 -3L-30 -3L-38 11Z M14 -3L28 -3L20 11Z", "#ffffff", 'opacity=".35"') + path$1("M-24 38C-4 58 26 52 32 32C20 40 -4 44 -24 38Z", "#7a2c12") + path$1("M-12 42C2 48 20 44 28 36C20 40 0 43 -12 42Z", "#ffffff") + line$1("M-66 28C-90 24 -92 6 -84 -8", d, 8) + line$1("M66 28C88 36 92 50 78 58", d, 8) + path$1("M-92 -8C-94 -18 -82 -30 -78 -20L-76 -8C-76 0 -90 2 -92 -8Z", y);
  },
  "meme-phone": (p2) => {
    let bubble = (x, y, s, c, k) => at(x, y, s, path$1("M-26 -16C-26 -22 -22 -24 -18 -24H18C22 -24 26 -22 26 -16V6C26 12 22 14 18 14H-6L-18 24V14C-22 14 -26 12 -26 6Z", c) + k), dots = (c) => circle$1(-11, -5, 3.6, c) + circle$1(0, -5, 3.6, c) + circle$1(11, -5, 3.6, c), heart2 = path$1("M0 8C-18 -4 -13 -18 -5 -17C-2 -16 0 -14 0 -11C0 -14 2 -16 5 -17C13 -18 18 -4 0 8Z", "#ffffff");
    return rect$1(-46, -72, 92, 168, INK, 16) + rect$1(-39, -62, 78, 146, p2.paper, 8) + rect$1(-12, -68, 24, 3.4, "#ffffff", 1.7, 'opacity=".5"') + eye(-17, -8, 13, 0, p2.paper, [0, -5]) + eye(17, -8, 13, 0, p2.paper, [0, -5]) + brow(-18, -28, 11, 5) + brow(18, -28, 11, -5) + oval(0, 26, 11, 14, "#7a1f38") + oval(0, 33, 7, 6, "#f07f92") + path$1("M-37 -2C-42 6 -42 12 -37 12C-32 12 -32 6 -37 -2ZM36 -14C31 -6 31 0 36 0C41 0 41 -6 36 -14Z", "#58b7e8") + line$1("M-46 40C-74 40 -80 60 -70 72M46 40C74 40 80 60 70 72", INK, 7) + bubble(-66, -56, 0.9, "#2fae66", dots("#ffffff")) + bubble(74, -40, 0.95, p2.c === "#ffffff" ? "#e8336d" : p2.c, heart2) + bubble(-74, 6, 0.8, "#3d8fe0", heart2) + bubble(76, 14, 0.78, "#2fae66", dots("#ffffff")) + bubble(6, -88, 0.7, p2.a, dots(INK)) + circle$1(46, -76, 17, "#e02a3c") + circle$1(46, -76, 17, "none", 'stroke="#ffffff" stroke-width="3"') + line$1("M34 -81H40L36 -77C42 -77 41 -70 34 -71M46 -81V-71M51 -79C52 -82 58 -82 57 -78C57 -76 53 -74 51 -71H58", "#ffffff", 2.8);
  },
  "meme-sloth": (p2) => {
    let f = "#9a7350", face = "#ecd3ad", d = "#5d4029", q = p2.b === "#ffffff" ? "#7fa9e6" : p2.b;
    return rect$1(-98, 60, 196, 36, "#ffffff", 16) + rect$1(-98, 78, 196, 20, "#e7dff0", 8) + rect$1(-60, -46, 120, 62, "#ffffff", 26) + rect$1(-60, -46, 120, 62, "none", 26, 'stroke="#d8cfe6" stroke-width="3"') + circle$1(0, -12, 50, f) + path$1("M-36 -14C-38 -44 -14 -46 0 -36C14 -46 38 -44 36 -14C34 12 18 24 0 24C-18 24 -34 12 -36 -14Z", face) + path$1("M-33 -22C-22 -26 -10 -18 -8 -8C-16 -2 -34 0 -40 6C-42 -4 -40 -16 -33 -22ZM33 -22C22 -26 10 -18 8 -8C16 -2 34 0 40 6C42 -4 40 -16 33 -22Z", d) + line$1("M-28 -10Q-21 -5 -13 -9", "#ffffff", 3.4) + eye(21, -11, 8, 0.6, d, [0, 2]) + oval(0, 2, 8, 5.4, INK) + line$1("M-13 11Q0 20 15 9", INK, 3.2) + path$1("M11 13C12 20 16 22 17 17C17 13 14 10 11 13Z", "#8fd0f2") + path$1("M-86 96C-92 42 -56 22 0 26C56 22 92 42 86 96Z", q) + times$1(4, (i) => line$1(`M${-60 + i * 40} ${i % 3 ? 27 : 38}V96`, "#ffffff", 5, 'opacity=".5"')) + line$1("M-88 62H88", "#ffffff", 5, 'opacity=".5"') + path$1("M-78 40C-50 22 50 22 78 40C70 46 40 38 0 40C-40 38 -70 46 -78 40Z", "#ffffff", 'opacity=".75"') + times$1(3, (i) => at(48 + i * 16, -48 - i * 17, 0.7 + i * 0.28, line$1("M-7 -7H7L-7 7H7", "#ffffff", 4.4))) + times$1(2, (i) => at(-32 + i * 64, 38, 1, oval(0, 0, 13, 9, f) + line$1("M-6 3V12M0 4V13M6 3V12", "#efe3cf", 3.4)));
  },
  "meme-wallet": (p2) => {
    let l = "#a35a2f", d = "#7a3d1b", moth = (x, y, s, r) => at(x, y, s, path$1("M0 0C-10 -16 -24 -12 -22 0C-20 8 -8 8 0 2ZM0 0C10 -16 24 -12 22 0C20 8 8 8 0 2Z", "#e9dcc3", 'stroke="#b9a683" stroke-width="1.6"') + oval(0, 1, 3, 9, "#8f7a56") + line$1("M-1 -7L-5 -14M1 -7L5 -14", "#8f7a56", 1.6), r);
    return path$1("M-80 -26C-60 -56 60 -56 80 -26L74 0H-74Z", d) + path$1("M-66 -26C-50 -42 50 -42 66 -26L60 -8H-60Z", INK) + rect$1(-86, -16, 172, 108, l, 18) + rect$1(-78, -8, 156, 92, "none", 13, 'stroke="#f0c391" stroke-width="2.6" stroke-dasharray="7 6" opacity=".8"') + eye(-28, 22, 16, 0.12, l, [0, 5]) + eye(28, 22, 16, 0.12, l, [0, 5]) + brow(-30, -1, 13, 6) + brow(30, -1, 13, -6) + line$1("M-17 62Q0 46 17 62", INK, 4.6) + path$1("M-40 38C-48 52 -48 62 -40 62C-32 62 -32 52 -40 38ZM42 40C34 54 34 68 42 68C50 68 50 54 42 40Z", "#6fc3ee") + path$1("M-40 66C-44 73 -44 78 -40 78C-36 78 -36 73 -40 66Z", "#6fc3ee") + moth(-8, -58, 1.05, -14) + moth(36, -80, 0.8, 18) + line$1("M-4 -46C2 -40 -8 -36 -2 -30M34 -68C30 -58 36 -52 28 -44", "#ffffff", 2, 'stroke-dasharray="3 5" opacity=".7"') + circle$1(76, 38, 9, p2.a) + circle$1(76, 38, 4, d);
  },
  "meme-chai": (p2) => {
    let t = "#c27a3f", steam = (x) => line$1(`M${x} -62C${x - 12} -74 ${x + 12} -82 ${x} -98`, "#ffffff", 5, 'opacity=".6"');
    return steam(-22) + steam(4) + steam(28) + oval(0, 90, 72, 11, "#ffffff") + oval(0, 87, 72, 10, p2.b === "#ffffff" ? "#e6dcf4" : p2.b) + path$1("M-52 -48H52L40 86H-40Z", "#ffffff", 'opacity=".38"') + path$1("M-49 -26H49L40 82C30 88 -30 88 -40 82Z", t) + oval(0, -26, 49, 8, "#dda064") + oval(-12, -27, 12, 3, "#f0c897") + oval(16, -25, 8, 2.4, "#f0c897") + line$1("M-52 -48H52", "#ffffff", 5, 'opacity=".85"') + line$1("M-43 -40L-34 76", "#ffffff", 5, 'opacity=".45"') + times$1(3, (i) => line$1(`M${-22 + i * 22} 62V80`, "#ffffff", 3.4, 'opacity=".28"')) + eye(-17, 6, 12, 0.42, t, [5, 2]) + eye(17, 6, 12, 0.42, t, [5, 2]) + brow(-17, -13, 11, 2) + brow(18, -17, 11, -3) + line$1("M-12 32C-2 40 14 38 21 26", INK, 4.2) + line$1("M17 25L25 24", INK, 3.4) + line$1("M48 6C74 2 82 22 66 34", t, 8) + at(58, 58, 1, rect$1(-15, -9, 46, 18, "#e2a24e", 6) + times$1(3, (i) => circle$1(-5 + i * 13, 0, 2, "#a5651f")), 24);
  },
  "meme-laptop": (p2) => {
    let s = p2.paper;
    return path$1("M-94 74H94L104 92C104 97 100 98 96 98H-96C-100 98 -104 97 -104 92Z", "#b9c2d3") + path$1("M-78 80H78L82 89H-82Z", "#8894ab") + rect$1(-22, 91, 44, 4, "#8894ab", 2) + rect$1(-80, -52, 160, 126, "#3b455c", 12) + rect$1(-72, -44, 144, 110, s, 5) + rect$1(-72, -44, 144, 14, p2.bg[1], 3) + times$1(3, (i) => circle$1(-63 + i * 10, -37, 3, [
      "#ee5b52",
      "#f4bd3f",
      "#5cc05e"
    ][i])) + eye(-28, 0, 17, 0.34, s, [0, 4]) + eye(28, 0, 17, 0.34, s, [0, 4]) + path$1("M-44 20C-38 28 -18 28 -12 20M12 20C18 28 38 28 44 20", "none", `stroke="${INK}" stroke-width="2.6" opacity=".45" stroke-linecap="round"`) + brow(-28, -22, 14, 6) + brow(28, -22, 14, -6) + line$1("M-20 46C-12 38 -6 50 2 44C10 38 14 48 22 42", INK, 4.4) + at(66, -62, 1, rect$1(-30, -19, 60, 38, "#ffffff", 5, `stroke="${INK}" stroke-width="2.6"`) + line$1("M-28 -16L0 5L28 -16", INK, 2.6) + circle$1(28, -18, 11, "#e02a3c") + line$1("M28 -24V-17M28 -13V-12.4", "#ffffff", 3.4), 9) + at(-74, -58, 0.8, rect$1(-30, -19, 60, 38, "#ffffff", 5, `stroke="${INK}" stroke-width="2.6"`) + line$1("M-28 -16L0 5L28 -16", INK, 2.6), -14);
  },
  "meme-dog": (p2) => {
    let f = "#d9a066", d = "#8a5530", cream = "#fff3e0", hat = p2.c === "#ffffff" ? "#e8336d" : p2.c;
    return at(0, 11, 0.9, path$1("M-56 98C-62 50 -34 30 0 30C34 30 62 50 56 98Z", f) + path$1("M-24 98C-28 60 -14 44 0 44C14 44 28 60 24 98Z", cream) + path$1("M-46 -40C-74 -44 -84 -8 -74 26C-58 32 -46 10 -42 -8Z", d) + path$1("M46 -40C74 -44 84 -8 74 26C58 32 46 10 42 -8Z", d) + path$1("M-50 -14C-50 -50 -24 -60 0 -60C24 -60 50 -50 50 -14C50 20 28 42 0 42C-28 42 -50 20 -50 -14Z", f) + path$1("M8 -58C30 -56 46 -40 46 -14C44 4 26 6 16 -4C8 -14 2 -44 8 -58Z", d, 'opacity=".55"') + oval(0, 18, 27, 21, cream) + eye(-20, -16, 13, 0, f, [7, -1]) + eye(22, -16, 13, 0, f, [7, -1]) + brow(-20, -37, 11, 4) + brow(22, -37, 11, -4) + oval(0, 8, 10, 7, INK) + oval(-3, 6, 3, 1.8, "#ffffff", 'opacity=".6"') + line$1("M0 15V22M-17 27C-8 31 -4 22 0 22C4 22 8 31 17 27", INK, 3.4) + path$1("M50 -34C44 -24 44 -16 50 -16C56 -16 56 -24 50 -34Z", "#6fc3ee") + path$1("M-30 -52L4 -104L26 -58C8 -66 -14 -64 -30 -52Z", hat) + line$1("M-18 -70L16 -78M-8 -86L10 -90", p2.b, 5) + circle$1(4, -104, 8, p2.a) + rect$1(-26, 42, 52, 9, "#c22b45", 4.5) + circle$1(0, 54, 7, p2.a) + oval(-26, 96, 16, 8, f) + oval(26, 96, 16, 8, f));
  }
}, CHARACTER_IDS = Object.keys(CHARACTERS), CHARACTER_NAMES = {
  "meme-cat": "Unimpressed cat",
  "meme-auntie": "Curious auntie",
  "meme-pigeon": "Proud pigeon",
  "meme-sweet": "Cool ladoo",
  "meme-phone": "Tired phone",
  "meme-sloth": "Sleepy sloth",
  "meme-wallet": "Empty wallet",
  "meme-chai": "Gossiping tea",
  "meme-laptop": "Overworked laptop",
  "meme-dog": "Guilty dog"
}, DRAWINGS = {
  ...MOTIFS,
  ...CHARACTERS
};
Object.keys(DRAWINGS);
var { marigoldHead, leafShape, blossom, polar, n, times, circle, line, path, rect } = ornaments;
function random(seed) {
  let h = 2166136261;
  for (let ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => (h = Math.imul(h ^ h >>> 15, 2246822507), h = Math.imul(h ^ h >>> 13, 3266489909), ((h ^= h >>> 16) >>> 0) / 4294967296);
}
var MEME = {
  top: 0.235,
  bottom: 0.7
}, memePicture = (landscape) => landscape ? {
  x: 0.5,
  y: 0,
  w: 0.5,
  h: 1
} : {
  x: 0,
  y: MEME.top,
  w: 1,
  h: MEME.bottom - MEME.top
};
function textBox(layout, landscape) {
  if (landscape) switch (layout) {
    case "spread":
      return {
        x: 0.07,
        y: 0.1,
        w: 0.46,
        h: 0.8,
        align: "start"
      };
    case "band":
      return {
        x: 0.07,
        y: 0.12,
        w: 0.5,
        h: 0.76,
        align: "start"
      };
    case "minimal":
      return {
        x: 0.25,
        y: 0.3,
        w: 0.5,
        h: 0.6,
        align: "center"
      };
    case "card":
      return {
        x: 0.46,
        y: 0.14,
        w: 0.44,
        h: 0.72,
        align: "center"
      };
    case "wreath":
      return {
        x: 0.32,
        y: 0.2,
        w: 0.36,
        h: 0.6,
        align: "center"
      };
    case "arch":
      return {
        x: 0.335,
        y: 0.22,
        w: 0.33,
        h: 0.68,
        align: "center"
      };
    case "meme":
      return {
        x: 0.04,
        y: 0.1,
        w: 0.42,
        h: 0.78,
        align: "center"
      };
    case "centered":
      return {
        x: 0.22,
        y: 0.2,
        w: 0.56,
        h: 0.64,
        align: "center"
      };
  }
  switch (layout) {
    case "spread":
      return {
        x: 0.08,
        y: 0.12,
        w: 0.84,
        h: 0.42,
        align: "center"
      };
    case "band":
      return {
        x: 0.09,
        y: 0.42,
        w: 0.82,
        h: 0.48,
        align: "start"
      };
    case "minimal":
      return {
        x: 0.1,
        y: 0.4,
        w: 0.8,
        h: 0.46,
        align: "center"
      };
    case "card":
      return {
        x: 0.13,
        y: 0.42,
        w: 0.74,
        h: 0.44,
        align: "center"
      };
    case "wreath":
      return {
        x: 0.15,
        y: 0.25,
        w: 0.7,
        h: 0.5,
        align: "center"
      };
    case "arch":
      return {
        x: 0.16,
        y: 0.24,
        w: 0.68,
        h: 0.4,
        align: "center"
      };
    case "meme":
      return {
        x: 0.06,
        y: 0.01,
        w: 0.88,
        h: 0.945,
        align: "center"
      };
    case "centered":
      return {
        x: 0.13,
        y: 0.2,
        w: 0.74,
        h: 0.44,
        align: "center"
      };
  }
}
var isLightSurface = (layout, tone) => tone === "light" || layout === "card" || layout === "arch" || layout === "meme";
function garland(w, p2, size) {
  let swags = Math.max(2, Math.round(w / (size * 13))), span = w / swags;
  return times(swags, (s) => times(11, (i) => {
    let t = i / 10;
    return marigoldHead(s * span + t * span, -size * 0.2 + Math.sin(t * Math.PI) * size * 2.6, size * 0.62, i % 2 ? p2.b : p2.a, i % 2 ? p2.a : p2.c);
  }) + leafShape(s * span, 0, size / 30, 180, "#2f8a4b", p2.b) + leafShape(s * span, 0, size / 34, 150, "#3aa35b", p2.b) + leafShape(s * span, 0, size / 34, 210, "#3aa35b", p2.b));
}
function backdrop(w, h, p2, tone, rand, id) {
  let u = Math.min(w, h);
  return tone === "light" ? rect(0, 0, w, h, p2.paper) + `<g opacity=".1">${`<g transform="translate(${n(w)} 0)">${mandala(p2, u * 0.42)}</g><g transform="translate(0 ${n(h)})">${mandala(p2, u * 0.42)}</g>`}</g>` : `<linearGradient id="${id}bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p2.bg[0]}"/><stop offset=".55" stop-color="${p2.bg[1]}"/><stop offset="1" stop-color="${p2.bg[2]}"/></linearGradient>` + rect(0, 0, w, h, `url(#${id}bg)`) + times(46, () => circle(rand() * w, rand() * h * 0.75, u * (12e-4 + rand() * 28e-4), p2.glow, `opacity="${n(0.25 + rand() * 0.6)}"`)) + times(9, () => circle(rand() * w, rand() * h, u * (0.02 + rand() * 0.05), p2.a, `opacity="${n(0.04 + rand() * 0.07)}"`));
}
var place = (motif, x, y, r) => `<g transform="translate(${n(x)} ${n(y)}) scale(${n(r / 100)})">${motif}</g>`;
function thinFrame(w, h, m, stroke, width) {
  let corner = (x, y, sx, sy) => `<g transform="translate(${n(x)} ${n(y)}) scale(${sx * width} ${sy * width})">${line("M0 30C0 12 12 0 30 0M6 34C6 18 18 6 34 6", stroke, 1.6)}${circle(9, 9, 3.4, stroke)}${path("M14 14C26 12 32 18 34 28C24 30 16 26 14 14Z", stroke)}</g>`;
  return rect(m, m, w - 2 * m, h - 2 * m, "none", width * 6, `stroke="${stroke}" stroke-width="${n(width)}"`) + corner(m * 1.35, m * 1.35, 1, 1) + corner(w - m * 1.35, m * 1.35, -1, 1) + corner(m * 1.35, h - m * 1.35, 1, -1) + corner(w - m * 1.35, h - m * 1.35, -1, -1);
}
function drawScene(input, w, h, id = "s") {
  let p2 = getPalette(input.palette), motif = (DRAWINGS[input.scene] ?? MOTIFS.lights)(p2, `${id}m`), rand = random(`${input.scene}${input.palette}${input.layout}`), landscape = w > h * 1.05, u = Math.min(w, h), { layout, tone } = input, back = input.bare ? "" : backdrop(w, h, p2, tone, rand, id), hang = tone === "dark" && !input.bare ? garland(w, p2, u * 0.036) : "";
  switch (layout) {
    case "spread":
      return back + hang + (landscape ? place(motif, w * 0.75, h * 0.55, h * 0.36) : place(motif, w * 0.5, h * 0.755, Math.min(w * 0.42, h * 0.23)));
    case "centered":
      return back + hang + thinFrame(w, h, u * 0.045, p2.a, u * 35e-4) + (landscape ? place(motif, w * 0.13, h * 0.72, h * 0.17) + place(motif.replaceAll(`${id}m`, `${id}k`), w * 0.87, h * 0.72, h * 0.17) : place(motif, w * 0.5, h * 0.8, Math.min(w * 0.3, h * 0.15)));
    case "card": {
      let b = landscape ? {
        x: 0.42,
        y: 0.08,
        w: 0.52,
        h: 0.84
      } : {
        x: 0.07,
        y: 0.38,
        w: 0.86,
        h: 0.53
      }, [x, y, bw, bh] = [
        b.x * w,
        b.y * h,
        b.w * w,
        b.h * h
      ];
      return back + (landscape ? place(motif, w * 0.21, h * 0.54, h * 0.32) : place(motif, w * 0.5, h * 0.205, Math.min(w * 0.36, h * 0.175))) + rect(x + u * 8e-3, y + u * 0.012, bw, bh, "#000000", u * 0.03, 'opacity=".22"') + rect(x, y, bw, bh, p2.paper, u * 0.03) + rect(x + u * 0.02, y + u * 0.02, bw - u * 0.04, bh - u * 0.04, "none", u * 0.02, `stroke="${p2.a}" stroke-width="${n(u * 28e-4)}"`);
    }
    case "wreath": {
      let cx = w / 2, cy = h / 2, rx = landscape ? h * 0.43 * 1.18 : w * 0.43, ry = landscape ? h * 0.43 : Math.min(h * 0.33, w * 0.58);
      return back + times(44, (i) => {
        if (Math.abs(i - 11) < 4) return "";
        let [a, b] = polar(1, i * (360 / 44)), x = cx + a * rx, y = cy + b * ry, s = u * 0.024 * (0.8 + rand() * 0.7);
        return i % 3 === 0 ? blossom(x, y, s * 1.7, i % 2 ? p2.c : p2.a, p2.b, 6, i * 13) : i % 3 === 1 ? leafShape(x, y, s / 24, i * (360 / 44) + 90 + (i % 2 ? 40 : -40), "#4a9a5c", "#8fce9a") : marigoldHead(x, y, s, p2.b, p2.a);
      }) + place(motif, cx, cy + ry * (landscape ? 0.9 : 1), u * (landscape ? 0.12 : 0.15));
    }
    case "minimal":
      return back + (landscape ? place(motif, w * 0.5, h * 0.17, h * 0.13) : place(motif, w * 0.5, h * 0.23, Math.min(w * 0.24, h * 0.13))) + line(`M${n(w * 0.44)} ${n(h * 0.93)}H${n(w * 0.56)}`, p2.a, u * 4e-3);
    case "band": {
      let fill = tone === "light" ? p2.bg[1] : p2.paper;
      return back + (landscape ? path(`M${n(w * 0.66)} 0H${w}V${h}H${n(w * 0.6)}Z`, fill) + path(`M${n(w * 0.645)} 0H${n(w * 0.66)}L${n(w * 0.6)} ${h}H${n(w * 0.585)}Z`, p2.a) + place(motif, w * 0.82, h * 0.52, h * 0.29) : path(`M0 0H${w}V${n(h * 0.33)}L0 ${n(h * 0.37)}Z`, fill) + path(`M0 ${n(h * 0.37)}L${w} ${n(h * 0.33)}V${n(h * 0.34)}L0 ${n(h * 0.38)}Z`, p2.a) + place(motif, w * 0.5, h * 0.185, Math.min(w * 0.33, h * 0.155)));
    }
    case "meme": {
      let box = memePicture(landscape), [cx, cy, r] = [
        (box.x + box.w / 2) * w,
        (box.y + box.h / 2) * h,
        Math.min(box.w * w, box.h * h) * 0.47
      ], far = Math.hypot(w, h), rays = input.bare ? "" : `<g opacity=".16">${times(12, (i) => {
        let [a, b] = polar(far, i * 30), [c, d] = polar(far, i * 30 + 15);
        return path(`M${n(cx)} ${n(cy)}L${n(cx + a)} ${n(cy + b)}L${n(cx + c)} ${n(cy + d)}Z`, p2.a);
      })}</g>`, edge = u * 8e-3;
      return back + rays + place(motif, cx, cy, r) + (landscape ? rect(0, 0, box.x * w, h, p2.paper) + rect(box.x * w - edge, 0, edge, h, p2.a) : rect(0, 0, w, MEME.top * h, p2.paper) + rect(0, MEME.top * h - edge, w, edge, p2.a) + rect(0, MEME.bottom * h, w, h - MEME.bottom * h, p2.paper) + rect(0, MEME.bottom * h, w, edge, p2.a));
    }
    case "arch": {
      let aw = landscape ? h * 0.82 : w * 0.86, x = (w - aw) / 2, top = h * (landscape ? 0.05 : 0.09), foot = landscape ? h : h * 0.7, r = aw / 2, shape = (g) => `M${n(x + g)} ${n(foot)}V${n(top + r * 0.9)}C${n(x + g)} ${n(top + r * 0.42)} ${n(x + aw * 0.3)} ${n(top + r * 0.34)} ${n(w / 2)} ${n(top + g)}C${n(x + aw * 0.7)} ${n(top + r * 0.34)} ${n(x + aw - g)} ${n(top + r * 0.42)} ${n(x + aw - g)} ${n(top + r * 0.9)}V${n(foot)}Z`;
      return back + path(shape(-u * 0.018), p2.a) + path(shape(0), p2.paper) + path(shape(u * 0.018), "none", `stroke="${p2.a}" stroke-width="${n(u * 26e-4)}"`) + (landscape ? place(motif, w * 0.14, h * 0.7, h * 0.22) + place(motif.replaceAll(`${id}m`, `${id}k`), w * 0.86, h * 0.7, h * 0.22) : place(motif, w * 0.5, h * 0.825, Math.min(w * 0.33, h * 0.155)));
    }
  }
}
function drawTile(scene, palette, w, h, id) {
  let p2 = getPalette(palette), motif = (DRAWINGS[scene] ?? MOTIFS.lights)(p2, `${id}m`);
  return backdrop(w, h, p2, "dark", random(scene + palette), id) + place(motif, w / 2, h * 0.53, Math.min(w, h) * 0.4);
}
function luminance(hex) {
  let [r, g, b] = [
    1,
    3,
    5
  ].map((i) => {
    let v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
var contrast = (a, b) => {
  let [x, y] = [luminance(a), luminance(b)].sort((m, n2) => n2 - m);
  return (x + 0.05) / (y + 0.05);
};
function cardColours(d) {
  let p2 = getPalette(d.palette), light = d.background ? luminance(d.background) > 0.45 || isLightSurface(d.layout, "dark") : isLightSurface(d.layout, d.tone);
  return {
    light,
    surface: isLightSurface(d.layout, "dark") ? p2.paper : d.background ?? (d.tone === "light" ? p2.paper : p2.bg[1]),
    ink: d.textColour ?? (light ? p2.ink : "#ffffff"),
    accent: d.textColour ?? (light ? p2.ink : p2.glow)
  };
}

export {
  PALETTES,
  getPalette,
  CHARACTER_IDS,
  CHARACTER_NAMES,
  MEME,
  memePicture,
  textBox,
  drawScene,
  drawTile,
  contrast,
  cardColours
};

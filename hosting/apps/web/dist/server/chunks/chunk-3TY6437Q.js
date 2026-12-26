import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  MEME,
  cardColours,
  drawScene,
  getPalette,
  memePicture,
  textBox
} from "./chunk-TSNBZFDV.js";
import {
  FONTS,
  __toESM,
  cn,
  languageInfo,
  require_jsx_runtime,
  require_react,
  useSite
} from "./chunk-UQYGPTOV.js";

// apps/web/dist/server/assets/card-CGlOT4Xp.js
var import_react = __toESM(require_react(), 1), import_jsx_runtime = __toESM(require_jsx_runtime(), 1), shareMessage = (s) => `${s.before}
${s.url}

${s.after}`;
function shareLinks(s) {
  let text = encodeURIComponent(shareMessage(s)), url = encodeURIComponent(s.url);
  return {
    whatsapp: `https://wa.me/?text=${text}`,
    telegram: `https://t.me/share/url?url=${url}&text=${encodeURIComponent(`${s.before}

${s.after}`)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
    x: `https://x.com/intent/post?text=${encodeURIComponent(s.title)}&url=${url}`,
    sms: `sms:?&body=${text}`,
    email: `mailto:?subject=${encodeURIComponent(s.title)}&body=${text}`
  };
}
var formatPhone = (phone) => phone.replace(/^(?:(\+91)|)(\d{5})(\d{5})$/, (_, code, a, b) => `${code ? `${code} ` : ""}${a} ${b}`), useIsoLayout = import_react.useEffect;
function fontsFor(d, lang) {
  let info = languageInfo(lang), chosen = FONTS.find((f) => f.id === d.font), latin = [
    "en",
    "hi",
    "mr"
  ].includes(info.code);
  return {
    title: chosen.scripts.includes(lang) ? chosen.family : latin ? "Rozha One" : info.font,
    body: info.font
  };
}
var guess = (c) => Math.max(0.42, Math.min(1, 1.12 - c.message.length / 620 - c.title.length / 260));
function GreetingCard({ card, className, live, fill, playKey = 0, children }) {
  let site = useSite(), phrases = site.cardWords[card.lang] ?? site.cardWords.en, d = card.design, p = getPalette(d.palette), id = (0, import_react.useId)().replace(/[^\w]/g, ""), root = (0, import_react.useRef)(null), text = (0, import_react.useRef)(null), [size, setSize] = (0, import_react.useState)(fill ? null : {
    w: 1080,
    h: 1350
  }), [scale, setScale] = (0, import_react.useState)(() => guess(card));
  useIsoLayout(() => {
    if (!fill || !root.current) return;
    let measure = () => {
      let { width, height } = root.current.getBoundingClientRect();
      width > 0 && height > 0 && setSize((s) => s && Math.abs(s.w - width) < 2 && Math.abs(s.h - height) < 2 ? s : {
        w: Math.round(width),
        h: Math.round(height)
      });
    };
    measure();
    let o = new ResizeObserver(measure);
    return o.observe(root.current), () => o.disconnect();
  }, [fill]), useIsoLayout(() => {
    let el = text.current;
    if (!el) return;
    let live2 = !0, fit = () => {
      if (!live2) return;
      let s = 1;
      for (; s > 0.24 && (el.style.setProperty("--s", String(s)), !(el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1)); s -= 0.04)
        ;
      setScale(s);
    };
    fit(), document.fonts?.ready.then(fit);
    let o = new ResizeObserver(fit);
    return o.observe(el), () => {
      live2 = !1, o.disconnect();
    };
  }, [`${card.title}|${card.message}|${card.senderName}|${card.senderPhone}|${card.recipientName}|${card.photoUrl}|${d.font}|${d.layout}|${card.lang}|${size?.w}|${size?.h}`]);
  let landscape = size ? size.w > size.h * 1.05 : !1, box = textBox(d.layout, landscape), bare = !!card.backgroundUrl || !!d.background, { ink, accent, light } = cardColours(d), fonts = fontsFor(d, card.lang), info = languageInfo(card.lang), centre = box.align === "center", inline = live || fill, art = (0, import_react.useMemo)(() => inline && size ? drawScene({
    scene: d.scene,
    palette: d.palette,
    layout: d.layout,
    tone: d.tone,
    bare
  }, size.w, size.h, `g${id}`) : "", [
    inline,
    size,
    d.scene,
    d.palette,
    d.layout,
    d.tone,
    bare,
    id
  ]), animate = live && d.animation !== "none", step = (i) => animate ? {
    "data-enter": d.animation === "rise" || d.animation === "unfold" ? d.animation : "fade",
    style: { animationDelay: `${(0.25 + i * 0.35).toFixed(2)}s` }
  } : {}, words = card.title.split(" "), meme = d.layout === "meme", plainFoot = meme ? !landscape : d.tone === "light" && !bare, background = d.background ? { background: d.background } : d.tone === "light" || meme ? { background: p.paper } : { background: `linear-gradient(${p.bg[0]}, ${p.bg[1]} 55%, ${p.bg[2]})` }, split = meme && !landscape, picture = memePicture(landscape), zone = (h) => ({ minHeight: `${(h * 100).toFixed(2)}cqh` }), titleSize = meme ? 0.105 : fonts.title === "Great Vibes" ? 0.17 : 0.145;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    ref: root,
    className: cn("relative isolate overflow-hidden", !fill && "aspect-[4/5]", className),
    style: {
      ...background,
      containerType: "size"
    },
    children: [
      card.backgroundUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
        src: card.backgroundUrl,
        alt: "",
        className: "absolute inset-0 -z-10 size-full object-cover"
      }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: cn("absolute inset-0 -z-10 opacity-35", d.tone === "light" ? "bg-white" : "bg-black") })] }),
      inline ? art && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
        viewBox: `0 0 ${size.w} ${size.h}`,
        className: cn("art absolute inset-0 -z-10 size-full", live ? "fade-in" : "still"),
        "aria-hidden": !0,
        dangerouslySetInnerHTML: { __html: art }
      }) : !bare && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
        src: `/art/v1/card/${d.scene}/${d.palette}/${d.layout}/${d.tone}.svg`,
        alt: "",
        loading: "lazy",
        decoding: "async",
        className: "absolute inset-0 -z-10 size-full"
      }),
      meme && card.photoUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
        src: card.photoUrl,
        alt: "",
        className: "absolute -z-10 object-cover",
        style: {
          left: `${picture.x * 100}%`,
          top: `${picture.y * 100}%`,
          width: `${picture.w * 100}%`,
          height: `${picture.h * 100}%`
        }
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        ref: text,
        lang: card.lang,
        dir: info.dir,
        className: cn("absolute flex flex-col overflow-hidden", split ? "justify-start" : "justify-center", centre ? "items-center text-center" : "items-start text-start"),
        style: {
          left: `${box.x * 100}%`,
          top: `${box.y * 100}%`,
          width: `${box.w * 100}%`,
          height: `${box.h * 100}%`,
          color: ink,
          fontFamily: `'${fonts.body}', Mukta, sans-serif`,
          lineHeight: Math.min(info.leading, info.code === "ur" ? 2.2 : 1.6),
          "--s": scale,
          "--u": `calc(min(${box.w * 100}cqw, ${box.h * 115}cqh) * var(--s))`
        },
        children: [
          !meme && card.photoUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
            "data-enter": step(0)["data-enter"],
            src: card.photoUrl,
            alt: "",
            className: "shrink-0 rounded-full object-cover",
            style: {
              width: `min(${box.w * 30}cqw, ${box.h * 30}cqh)`,
              aspectRatio: 1,
              border: `max(3px, .4cqw) solid ${p.a}`,
              marginBottom: "calc(var(--u) * .03)",
              ...step(0).style
            }
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: split ? "flex w-full shrink-0 flex-col justify-center" : "contents",
            style: split ? zone(MEME.top - box.y - 0.02) : void 0,
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              "data-enter": d.animation === "letters" ? void 0 : step(0)["data-enter"],
              className: "max-w-full",
              style: {
                ...step(0).style,
                color: accent,
                fontFamily: `'${fonts.title}', 'Rozha One', '${fonts.body}'`,
                fontSize: `calc(var(--u) * ${titleSize})`,
                lineHeight: fonts.title.startsWith("Noto") ? info.leading * 0.8 : 1.12,
                marginBottom: split ? 0 : `calc(var(--u) * ${meme ? 0.07 : 0.035})`,
                fontWeight: fonts.title === "Cinzel" ? 600 : 400
              },
              role: "heading",
              "aria-level": live ? 1 : 3,
              children: animate && d.animation === "letters" ? words.map((w, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                "data-enter": "letter",
                className: "inline-block whitespace-pre",
                style: { animationDelay: `${(0.25 + i * 0.22).toFixed(2)}s` },
                children: [w, i < words.length - 1 ? " " : ""]
              }, i)) : card.title
            })
          }),
          split && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "w-full shrink-0",
            style: zone(MEME.bottom - MEME.top + 0.035)
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: cn("max-w-full", split && "flex w-full shrink-0 flex-col justify-center", meme && "font-semibold"),
            style: {
              fontSize: meme ? "min(calc(var(--u) * .078), 2.4rem)" : "min(calc(var(--u) * .066), 2.1rem)",
              ...split ? zone(box.y + box.h - MEME.bottom - 0.02) : {}
            },
            children: [
              card.recipientName && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                ...step(1),
                className: "mb-[.25em] break-words",
                children: phrases.dear.replace("{name}", () => card.recipientName)
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                ...step(1.4),
                className: "break-words whitespace-pre-line",
                children: card.message
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                ...step(2.4),
                className: meme ? "mt-[.5em] text-[.62em] font-normal" : "mt-[.8em]",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-[.86em] opacity-90",
                    children: phrases.from
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "break-words",
                    style: {
                      color: accent,
                      fontFamily: `'${fonts.title}', 'Rozha One', '${fonts.body}'`,
                      fontSize: "1.5em",
                      lineHeight: 1.25
                    },
                    children: card.senderName
                  }),
                  card.senderPhone && (live ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
                    href: `tel:${card.senderPhone}`,
                    dir: "ltr",
                    className: "inline-block text-[.85em] underline underline-offset-4",
                    style: { outlineColor: light ? p.ink : "#fff" },
                    children: formatPhone(card.senderPhone)
                  }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    dir: "ltr",
                    className: "text-[.8em]",
                    children: formatPhone(card.senderPhone)
                  }))
                ]
              })
            ]
          })
        ]
      }, playKey),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: cn("pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full px-[.6em] py-[.22em] leading-none whitespace-nowrap", !plainFoot && "bg-black/30", fill ? "bottom-[max(6px,1.6cqh)] text-[max(11px,min(1.8cqh,16px))]" : "bottom-[1.8cqh] text-[2.6cqw]"),
        style: {
          color: plainFoot ? p.ink : "#fff",
          fontFamily: "Mukta, sans-serif"
        },
        dir: "ltr",
        "data-brand": !0,
        children: site.siteName
      }),
      children
    ]
  });
}

export {
  shareMessage,
  shareLinks,
  formatPhone,
  GreetingCard
};

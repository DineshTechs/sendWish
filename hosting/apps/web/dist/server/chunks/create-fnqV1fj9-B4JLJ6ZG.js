import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  Effects,
  SharePanel,
  playMusic,
  stopMusic
} from "./chunk-L2AYRNTO.js";
import "./chunk-NXYTAW2S.js";
import {
  NamesForm,
  Trap
} from "./chunk-FGUF6632.js";
import {
  templateContent
} from "./chunk-4NH3NN2V.js";
import {
  GreetingCard
} from "./chunk-3TY6437Q.js";
import {
  CHARACTER_IDS,
  CHARACTER_NAMES,
  PALETTES,
  cardColours,
  contrast
} from "./chunk-TSNBZFDV.js";
import {
  Chips,
  Field,
  Input,
  Select,
  Textarea
} from "./chunk-ZJDHDG7U.js";
import {
  PageHead
} from "./chunk-HKXWLOGA.js";
import {
  ANIMATIONS,
  Button,
  ChevronDown,
  DateText,
  EFFECTS,
  EXPIRY_DAYS,
  Eye,
  FONTS,
  ImagePlus,
  LAYOUT_IDS,
  Link,
  LoaderCircle,
  Play,
  Rich,
  SOLEMN,
  SOUND_NAMES,
  Shuffle,
  Trash,
  __toESM,
  api,
  cn,
  fontOf,
  langOf,
  languageInfo,
  load,
  rememberMine,
  require_jsx_runtime,
  require_react,
  soundsFor,
  tile,
  toast,
  useAccount,
  useLoaderData,
  useLocale,
  useSite,
  useT
} from "./chunk-UQYGPTOV.js";

// apps/web/dist/server/assets/create-fnqV1fj9.js
var import_react = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
var STEPS = [
  "Occasion",
  "Card",
  "Message",
  "Names",
  "Style",
  "Send"
], plainDesign = (f) => ({
  scene: f.scene,
  palette: f.palette,
  layout: "spread",
  tone: "dark",
  font: "rozha",
  animation: "rise",
  effect: "sparkles",
  opening: "none",
  textColour: null,
  background: null,
  music: !1,
  sound: "box"
}), newDraft = (lang) => ({
  festival: "",
  template: null,
  backgroundUrl: null,
  design: plainDesign({
    scene: "lights",
    palette: "marigold"
  }),
  title: "",
  ownTitle: !1,
  message: "",
  wishId: null,
  lang,
  senderName: "",
  senderPhone: "",
  showPhone: !1,
  recipientName: "",
  photo: null,
  expiryDays: 0
}), withFestival = (d, f) => d.festival === f.slug ? d : {
  ...d,
  festival: f.slug,
  template: null,
  backgroundUrl: null,
  design: {
    ...plainDesign(f),
    sound: soundsFor(f.slug, f.scene)[0]
  },
  title: d.ownTitle && !isCaption(d) ? d.title : f.greeting,
  ownTitle: d.ownTitle && !isCaption(d),
  message: "",
  caption: null,
  wishId: null
}, isCaption = (d) => !!(d.caption && d.caption.title === d.title && d.caption.message === d.message), wordsOf = (d, t) => t.caption ? (d.ownTitle || d.message) && !isCaption(d) ? {} : {
  ...t.caption,
  caption: t.caption,
  ownTitle: !0,
  wishId: null
} : isCaption(d) ? {
  title: t.festival?.greeting ?? "",
  message: "",
  caption: null,
  ownTitle: !1
} : {}, withTemplate = (d, t) => ({
  ...d,
  ...wordsOf(d, t),
  template: t.slug,
  backgroundUrl: t.backgroundUrl,
  design: {
    ...t.design,
    music: d.design.music,
    sound: d.design.sound
  }
}), toCard = (d, t, placeholder = !0) => ({
  title: d.title || (placeholder ? t("Your heading") : ""),
  message: d.message || (placeholder ? t("Your message goes here.") : ""),
  senderName: d.senderName || (placeholder ? t("forward.name") : ""),
  senderPhone: d.showPhone ? d.senderPhone : null,
  recipientName: d.recipientName || null,
  photoUrl: d.photo?.url ?? null,
  backgroundUrl: d.backgroundUrl,
  lang: d.lang,
  design: d.design
}), toRequest = (d) => ({
  festival: d.festival,
  template: d.template ?? void 0,
  wishId: d.wishId ?? void 0,
  lang: d.lang,
  title: d.title,
  message: d.message,
  design: d.design,
  photoId: d.photo?.id,
  senderName: d.senderName,
  senderPhone: d.senderPhone,
  showPhone: d.showPhone,
  recipientName: d.recipientName,
  expiryDays: d.expiryDays
});
function missing(d) {
  return {
    ...d.festival ? {} : { 0: "Choose an occasion" },
    ...d.title.trim() && d.message.trim() ? {} : { 2: "Add a heading and a message" },
    ...d.senderName.trim() ? {} : { 3: "Add your name" }
  };
}
var KEY = "sw_draft", saveDraft = (d) => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(d));
  } catch {
  }
};
function readDraft() {
  try {
    let d = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    return d && typeof d.festival == "string" && d.design ? {
      ...newDraft("en"),
      ...d
    } : null;
  } catch {
    return null;
  }
}
var clearDraft = () => sessionStorage.removeItem(KEY);
function OccasionStep({ d, festivals, onPick }) {
  let t = useT(), [q, setQ] = (0, import_react.useState)(""), soon = [...festivals.filter((f) => f.name.toLowerCase().includes(q.trim().toLowerCase()) || f.greeting.toLowerCase().includes(q.trim().toLowerCase()))].sort((a, b) => (a.next?.daysAway ?? 500) - (b.next?.daysAway ?? 500));
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
      type: "search",
      "aria-label": t("Find an occasion"),
      placeholder: t("Find an occasion"),
      value: q,
      onChange: (e) => setQ(e.target.value)
    }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
      className: "mt-4",
      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
        className: "sr-only",
        children: t("Occasion")
      }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "grid grid-cols-2 gap-3 sm:grid-cols-3",
        children: soon.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
          className: "relative overflow-hidden rounded-xl border border-line has-checked:border-accent has-checked:outline-3 has-checked:outline-accent has-focus-visible:outline-3 has-focus-visible:outline-accent hover:border-accent",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
              type: "radio",
              name: "festival",
              className: "absolute opacity-0",
              checked: d.festival === f.slug,
              onChange: () => onPick(f)
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
              src: tile(f.scene, f.palette),
              alt: "",
              width: 480,
              height: 360,
              loading: "lazy",
              className: "aspect-[5/3] w-full object-cover"
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
              className: "block px-3 pt-2 leading-tight font-semibold",
              children: f.name
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
              className: "block px-3 pb-2.5 text-[.9rem] text-muted",
              children: f.next && f.kind !== "PERSONAL" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateText, {
                date: f.next.date,
                style: "short"
              }) : t("Any day")
            })
          ]
        }, f.slug))
      })]
    }),
    soon.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
      className: "mt-4 text-muted",
      children: t("No occasion by that name. Try another spelling.")
    })
  ] });
}
function TemplateStep({ d, onPick, first }) {
  let tr = useT(), { lang } = useLocale(), [items, setItems] = (0, import_react.useState)(first && first.festival === d.festival ? first.items : null), [failed, setFailed] = (0, import_react.useState)(!1);
  return (0, import_react.useEffect)(() => {
    if (first && first.festival === d.festival) return setItems(first.items);
    setItems(null), setFailed(!1), api("/templates", { query: {
      festival: d.festival,
      lang
    } }).then((r) => setItems(r.items), () => setFailed(!0));
  }, [
    d.festival,
    lang,
    first
  ]), failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
    role: "alert",
    children: tr("The cards did not load. Check your connection and open this step again.")
  }) : items ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
    className: "sr-only",
    children: tr("Card")
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    className: "grid grid-cols-2 gap-4 sm:grid-cols-3",
    children: items.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
      className: "group relative",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
          type: "radio",
          name: "template",
          className: "peer absolute opacity-0",
          checked: d.template === t.slug,
          onChange: () => onPick(t)
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
          className: "block overflow-hidden rounded-xl outline-offset-3 peer-checked:outline-3 peer-checked:outline-accent peer-focus-visible:outline-3 peer-focus-visible:outline-accent",
          "aria-hidden": !0,
          inert: !0,
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GreetingCard, { card: {
            ...templateContent(t, tr, lang),
            ...isCaption(d) || t.caption && !d.message ? {} : {
              ...d.message ? { message: d.message } : {},
              ...d.title ? { title: d.title } : {}
            },
            lang: d.lang
          } })
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
          className: "mt-1.5 block leading-tight font-semibold",
          children: tr(t.style.name)
        })
      ]
    }, t.slug))
  })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    role: "status",
    "aria-label": tr("common.loading"),
    className: "grid grid-cols-2 gap-4 sm:grid-cols-3",
    children: [
      0,
      1,
      2,
      3,
      4,
      5
    ].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mb-7 aspect-[4/5] rounded-xl bg-tint" }, i))
  });
}
function MessageStep({ d, set, errors }) {
  let t = useT(), site = useSite(), { lang } = useLocale(), [items, setItems] = (0, import_react.useState)([]), [tone, setTone] = (0, import_react.useState)(""), [other, setOther] = (0, import_react.useState)(!1);
  (0, import_react.useEffect)(() => {
    let live = !0;
    return (async () => {
      let ask = (wishLang) => api("/wishes", { query: {
        festival: d.festival,
        category: tone,
        wishLang,
        lang
      } }), own = await ask(d.lang), all = own.items.length ? own : await ask("en");
      live && (setItems(all.items), setOther(!own.items.length && all.items.length > 0));
    })().catch(() => {
    }), () => {
      live = !1;
    };
  }, [
    d.festival,
    d.lang,
    tone,
    lang
  ]);
  let info = languageInfo(d.lang), use = (w) => set({
    message: w.text,
    wishId: w.id
  });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-5",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
        label: t("Language of the card"),
        children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
          ...p,
          value: d.lang,
          onChange: (e) => set({ lang: e.target.value }),
          children: site.languages.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
            value: l.code,
            children: [l.nativeName, l.code === "en" ? "" : ` (${l.name})`]
          }, l.code))
        })
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
        label: t("Heading"),
        error: errors.title,
        children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
          ...p,
          maxLength: 80,
          value: d.title,
          dir: info.dir,
          lang: d.lang,
          style: { fontFamily: `${fontOf(d.lang)}, Mukta` },
          onChange: (e) => set({
            title: e.target.value,
            ownTitle: !0
          })
        })
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
        label: t("Message"),
        error: errors.message,
        hint: t("{n} of {max} characters", {
          n: d.message.length,
          max: 700
        }),
        children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
          ...p,
          rows: 5,
          maxLength: 700,
          value: d.message,
          dir: info.dir,
          lang: d.lang,
          style: { fontFamily: `${fontOf(d.lang)}, Mukta` },
          onChange: (e) => set({ message: e.target.value })
        })
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "mb-2 flex items-center justify-between gap-3",
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
            className: "text-xl",
            children: t("Or start from one of ours")
          }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
            variant: "outline",
            size: "sm",
            disabled: !items.length,
            onClick: () => {
              let rest = items.filter((w) => w.id !== d.wishId);
              use((rest.length ? rest : items)[Math.floor(Math.random() * (rest.length || items.length))]);
            },
            children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shuffle, {}), t("Surprise me")]
          })]
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
          label: t("Tone"),
          hideLabel: !0,
          value: tone,
          onChange: setTone,
          options: [
            {
              value: "",
              label: "All"
            },
            {
              value: "short",
              label: "Short"
            },
            {
              value: "heart",
              label: "Heartfelt"
            },
            {
              value: "funny",
              label: "Funny"
            },
            {
              value: "sarcastic",
              label: "Sarcastic"
            },
            {
              value: "formal",
              label: "Formal"
            },
            {
              value: "family",
              label: "Family"
            },
            {
              value: "friends",
              label: "Friends"
            }
          ]
        }),
        other && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          className: "mt-3 text-muted",
          children: t("We have no messages in {language} for this yet. Here are English ones. You can also write your own above.", { language: info.nativeName })
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
          className: "mt-3 max-h-96 space-y-2 overflow-y-auto pe-1",
          children: [items.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
            type: "button",
            lang: w.lang,
            dir: languageInfo(w.lang).dir,
            "aria-pressed": d.wishId === w.id && d.message === w.text,
            onClick: () => use(w),
            className: "w-full rounded-xl border border-line p-3.5 text-start hover:border-accent aria-pressed:border-accent aria-pressed:bg-tint",
            children: w.text
          }) }, w.id)), items.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
            className: "text-muted",
            children: t("Nothing in this tone yet.")
          })]
        })
      ] })
    ]
  });
}
var LABELS = {
  spread: "Open",
  centered: "Framed",
  card: "Paper",
  wreath: "Wreath",
  minimal: "Simple",
  band: "Poster",
  arch: "Arch",
  meme: "Meme",
  none: "None",
  fade: "Fade in",
  rise: "Rise",
  unfold: "Unfold",
  letters: "Word by word",
  sparkles: "Sparkles",
  petals: "Petals",
  snow: "Snow",
  confetti: "Confetti",
  fireworks: "Fireworks",
  hearts: "Hearts",
  colours: "Colour powder",
  embers: "Embers",
  envelope: "Envelope"
}, TEXT = [
  null,
  "#ffffff",
  "#ffe39a",
  "#2a1033",
  "#6a0a3c",
  "#07392f",
  "#121f4d"
], GROUNDS = [
  null,
  "#2a1033",
  "#0b3d3a",
  "#7a1c0a",
  "#111827",
  "#fff8ea",
  "#fdeef4",
  "#eef6f3"
];
function StyleStep({ d, set, own }) {
  let t = useT(), site = useSite(), design = d.design, fitting = soundsFor(d.festival, design.scene), sounds = design.music && !fitting.includes(design.sound) ? [...fitting, design.sound] : fitting, change = (c) => set({ design: {
    ...design,
    ...c
  } }), file = (0, import_react.useRef)(null), [busy, setBusy] = (0, import_react.useState)(!1), { surface, ink } = cardColours(design), weak = design.textColour !== null && !d.backgroundUrl && contrast(surface, ink) < 3;
  (0, import_react.useEffect)(() => stopMusic, []);
  let upload = async (f) => {
    if (f.size > site.uploads.maxMegabytes * 1048576) return void toast.error(t("Choose a photo smaller than {n} MB.", { n: site.uploads.maxMegabytes }));
    setBusy(!0);
    let body = new FormData();
    body.append("file", f);
    try {
      set({ photo: await api("/media/photos", { body }) });
    } catch (e) {
      toast.error(e.message);
    }
    setBusy(!1);
  }, colour = (label, value, options, onChange) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
    label,
    value,
    onChange,
    options: [.../* @__PURE__ */ new Set([...options, value])].map((c) => ({
      value: c,
      label: c ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
        className: "sr-only",
        children: c
      }) : "From the card",
      swatch: c ?? void 0
    }))
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
    className: "mt-2 inline-flex items-center gap-2 text-[.98rem] text-muted",
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
      type: "color",
      value: value ?? "#ffffff",
      onChange: (e) => onChange(e.target.value),
      className: "h-9 w-12 rounded border border-line bg-surface"
    }), t("Pick any colour")]
  })] }), chips = (ids) => ids.map((v) => ({
    value: v,
    label: t(LABELS[v] ?? v)
  }));
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-7",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
        className: "mb-2 font-semibold",
        children: t("Colours")
      }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "grid grid-cols-5 gap-2 sm:grid-cols-7",
        children: Object.entries(PALETTES).map(([k, p]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
          title: p.name,
          className: "relative aspect-square overflow-hidden rounded-xl border border-line has-checked:outline-3 has-checked:outline-offset-2 has-checked:outline-accent has-focus-visible:outline-3 has-focus-visible:outline-accent",
          style: { background: `linear-gradient(${p.bg[0]}, ${p.bg[1]} 55%, ${p.bg[2]})` },
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
            type: "radio",
            name: "palette",
            className: "absolute opacity-0",
            "aria-label": p.name,
            checked: design.palette === k,
            onChange: () => change({ palette: k })
          }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            className: "absolute inset-x-0 bottom-1.5 flex justify-center gap-1",
            children: [
              p.a,
              p.b,
              p.c
            ].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
              className: "size-2.5 rounded-full",
              style: { background: c }
            }, c))
          })]
        }, k))
      })] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
        label: t("Layout"),
        value: design.layout,
        onChange: (layout) => change({ layout }),
        options: chips(LAYOUT_IDS.filter((l) => l !== "meme" || !SOLEMN.has(d.festival)))
      }),
      design.layout === "meme" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
          className: "mb-2 font-semibold",
          children: t("Picture")
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
          className: "grid grid-cols-4 gap-2 sm:grid-cols-6",
          children: [...own ? [own] : [], ...CHARACTER_IDS].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
            className: "relative overflow-hidden rounded-xl border border-line has-checked:outline-3 has-checked:outline-offset-2 has-checked:outline-accent has-focus-visible:outline-3 has-focus-visible:outline-accent",
            children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
              type: "radio",
              name: "character",
              className: "absolute opacity-0",
              "aria-label": t(c in CHARACTER_NAMES ? CHARACTER_NAMES[c] : "The picture of the occasion"),
              checked: design.scene === c,
              onChange: () => change({ scene: c })
            }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
              src: tile(c, design.palette),
              alt: "",
              width: 480,
              height: 360,
              loading: "lazy",
              className: "aspect-[4/3] w-full object-cover"
            })]
          }, c))
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          className: "mt-2 text-muted",
          children: t("Your own photo works too. Add it below and it fills the picture.")
        })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
        label: t("Background"),
        value: design.tone,
        onChange: (tone) => change({ tone }),
        options: [{
          value: "dark",
          label: "Deep"
        }, {
          value: "light",
          label: "Light"
        }]
      }),
      colour(t("Plain background colour"), design.background, GROUNDS, (background) => change({ background })),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
        label: t("Lettering"),
        value: design.font,
        onChange: (font) => change({ font }),
        options: FONTS.map((f) => ({
          value: f.id,
          label: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
            style: { fontFamily: `'${f.family}'` },
            children: f.name
          })
        }))
      }),
      !FONTS.find((f) => f.id === design.font).scripts.some((s) => s === d.lang) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "-mt-4 text-muted",
        children: t("This lettering has no {language} letters, so the card uses a matching style.", { language: languageInfo(d.lang).nativeName })
      }),
      colour(t("Text colour"), design.textColour, TEXT, (textColour) => change({ textColour })),
      weak && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        role: "status",
        className: "-mt-4 font-semibold text-danger",
        children: t("This text colour is hard to read on this card.")
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
        label: t("How the words arrive"),
        value: design.animation,
        onChange: (animation) => change({ animation }),
        options: chips(ANIMATIONS)
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
        label: t("In the air"),
        value: design.effect,
        onChange: (effect) => change({ effect }),
        options: chips(EFFECTS)
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
        label: t("Opening"),
        value: design.opening,
        onChange: (opening) => change({ opening }),
        options: [{
          value: "none",
          label: "Straight away"
        }, {
          value: "envelope",
          label: "In an envelope"
        }]
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
        label: t("Sound"),
        value: design.music ? design.sound : null,
        onChange: (sound) => {
          change(sound ? {
            music: !0,
            sound
          } : { music: !1 }), sound ? playMusic(sound, design.scene + d.festival) : stopMusic();
        },
        options: [{
          value: null,
          label: "None"
        }, ...sounds.map((s) => ({
          value: s,
          label: t(SOUND_NAMES[s])
        }))]
      }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "mt-2 text-muted",
        children: t("Tap one to hear it. It plays when the person opens the card or taps the sound button, and they can turn it off.")
      })] }),
      site.uploads.photos && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          className: "mb-2 font-semibold",
          children: t("Photo")
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
          ref: file,
          type: "file",
          accept: "image/jpeg,image/png,image/webp,image/avif",
          className: "sr-only",
          tabIndex: -1,
          "aria-label": t("Choose a photo"),
          onChange: (e) => {
            let f = e.target.files?.[0];
            f && upload(f), e.target.value = "";
          }
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "flex flex-wrap items-center gap-3",
          children: [
            d.photo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
              src: d.photo.url,
              alt: t("Your photo"),
              className: "size-16 rounded-full object-cover"
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
              variant: "outline",
              disabled: busy,
              onClick: () => file.current?.click(),
              children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, {}), d.photo ? t("Change photo") : t("Add a photo")]
            }),
            d.photo && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
              variant: "ghost",
              onClick: () => set({ photo: null }),
              children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash, {}), t("Remove")]
            })
          ]
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          className: "mt-2 text-muted",
          children: t("Up to {n} MB. Location details are removed. Everyone who gets the card, or a forwarded copy, sees the photo.", { n: site.uploads.maxMegabytes })
        })
      ] })
    ]
  });
}
var StepTabs = ({ steps, current, done, onGo, t }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
  "aria-label": t("Steps"),
  className: "no-bar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0",
  children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
    className: "flex gap-1.5",
    children: steps.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
      type: "button",
      disabled: !done(i),
      "aria-current": i === current ? "step" : void 0,
      onClick: () => onGo(i),
      className: cn("flex min-h-11 items-center gap-2 rounded-full px-3.5 whitespace-nowrap", i === current ? "bg-accent font-semibold text-on-accent" : "text-muted enabled:hover:text-accent disabled:opacity-60"),
      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
        className: "font-display",
        children: i + 1
      }), t(s)]
    }) }, s))
  })
});
async function loader(args) {
  let q = new URL(args.request.url).searchParams, { items } = await load(args, "/festivals"), skip = (p) => p.catch(() => null), [template, wishes] = await Promise.all([q.get("template") ? skip(load(args, `/templates/${encodeURIComponent(q.get("template"))}`)) : null, q.get("wish") ? skip(load(args, "/wishes", { ids: q.get("wish") })) : null]), wish = wishes?.items[0] ?? null, start = newDraft(langOf(args.request)), festival = items.find((f) => f.slug === (q.get("festival") ?? wish?.festival.slug ?? template?.festival?.slug));
  festival && (start = withFestival(start, festival)), template && (start = withTemplate(start, template)), wish && (start = {
    ...start,
    message: wish.text,
    wishId: wish.id,
    lang: wish.lang
  });
  let cards = festival && !template ? await skip(load(args, "/templates", { festival: festival.slug })) : null;
  return {
    festivals: items,
    start,
    first: festival && cards ? {
      festival: festival.slug,
      items: cards.items
    } : null,
    fresh: !!festival,
    saved: q.get("design"),
    step: festival ? template ? wish ? 3 : 2 : 1 : 0
  };
}
var shouldRevalidate = () => !1, meta = ({ url, t }) => ({
  title: t("Create a greeting card"),
  description: t("Choose an occasion, a card and a message, add your name and get a link to share on WhatsApp. No account needed."),
  canonical: "/create",
  noindex: url.search !== ""
}), HEADINGS = [
  "What are you celebrating?",
  "Choose a card",
  "What do you want to say?",
  "Who is it from?",
  "Make it yours",
  "Check it and get your link"
];
function Create() {
  let { festivals, start, fresh, saved, step: begin, first } = useLoaderData(), t = useT(), { lang } = useLocale(), { user } = useAccount(), [d, setD] = (0, import_react.useState)(start), [step, setStep] = (0, import_react.useState)(begin), [errors, setErrors] = (0, import_react.useState)({}), [busy, setBusy] = (0, import_react.useState)(!1), [ready, setReady] = (0, import_react.useState)(!1);
  (0, import_react.useEffect)(() => setReady(!0), []);
  let [made, setMade] = (0, import_react.useState)(null), [shown, setOpen] = (0, import_react.useState)(null), open = shown ?? step > 1, [play, setPlay] = (0, import_react.useState)(0), heading = (0, import_react.useRef)(null), trap = (0, import_react.useRef)(""), set = (change) => setD((x) => ({
    ...x,
    ...change
  }));
  (0, import_react.useEffect)(() => {
    if (saved) api("/me/designs").then(({ items }) => {
      let s = items.find((i) => i.id === saved);
      s && (setD((x) => ({
        ...x,
        festival: s.festival,
        title: s.title,
        ownTitle: !0,
        message: s.message,
        lang: s.lang,
        design: s.design,
        template: null
      })), setStep(3));
    }, () => {
    });
    else if (!fresh) {
      let draft = readDraft();
      draft?.festival && setD(draft);
    }
  }, [saved, fresh]), (0, import_react.useEffect)(() => {
    made || saveDraft(d);
  }, [d, made]), (0, import_react.useEffect)(() => {
    user?.senderName && setD((x) => x.senderName ? x : {
      ...x,
      senderName: user.senderName,
      senderPhone: user.senderPhone ?? ""
    });
  }, [user]), (0, import_react.useEffect)(() => {
    if (d.ownTitle || !d.festival) return;
    let live = !0;
    return api(`/festivals/${d.festival}`, { query: { lang: d.lang } }).then((f) => live && setD((x) => x.ownTitle ? x : {
      ...x,
      title: f.greeting
    }), () => {
    }), () => {
      live = !1;
    };
  }, [
    d.festival,
    d.lang,
    d.ownTitle
  ]);
  let meme = isCaption(d) ? d.template : null;
  (0, import_react.useEffect)(() => {
    if (!meme) return;
    let live = !0;
    return api(`/templates/${meme}`, { query: { lang: d.lang } }).then(({ caption }) => live && caption && setD((x) => isCaption(x) && x.template === meme && caption.title !== x.title ? {
      ...x,
      ...caption,
      caption
    } : x), () => {
    }), () => {
      live = !1;
    };
  }, [meme, d.lang]);
  let gaps = missing(d), go = (to) => {
    let blocking = Object.keys(gaps).map(Number).find((i) => i < to), target = blocking ?? to;
    blocking !== void 0 && toast.error(t(gaps[blocking])), setStep(target), requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: !0 }), heading.current?.scrollIntoView({
        block: "start",
        behavior: "smooth"
      });
    });
  }, create = async () => {
    setBusy(!0), setErrors({});
    try {
      let r = await api("/greetings", { body: {
        ...toRequest(d),
        website: trap.current
      } });
      rememberMine({
        token: r.token,
        manageToken: r.manageToken,
        title: d.title,
        to: d.recipientName || void 0,
        at: (/* @__PURE__ */ new Date()).toISOString()
      }), clearDraft(), setMade(r), window.scrollTo({ top: 0 });
    } catch (e) {
      let { fields = {}, message } = e;
      setErrors(fields), toast.error(message), fields.senderName || fields.senderPhone || fields.recipientName ? setStep(3) : (fields.message || fields.title) && setStep(2);
    }
    setBusy(!1);
  }, keep = async () => {
    try {
      await api("/me/designs", { body: {
        name: `${d.title}`.slice(0, 60),
        festival: d.festival,
        title: d.title,
        message: d.message,
        lang: d.lang,
        design: d.design
      } }), toast.success(t("Saved to your designs"));
    } catch (e) {
      toast.error(e.message);
    }
  }, card = toCard(d, t), last = step === STEPS.length - 1;
  return made ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "wrap grid items-start gap-10 py-10 lg:grid-cols-[1fr_24rem]",
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "max-w-xl",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
          className: "text-[clamp(2.2rem,6vw,3.5rem)]",
          children: t("forward.ready")
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          className: "mt-2 mb-6 text-lg text-muted",
          children: t("forward.readyText")
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SharePanel, { g: {
          ...made,
          title: d.title,
          festival: d.festival
        } }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-5",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
              asChild: !0,
              children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
                to: `/g/${made.token}`,
                children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {}), t("forward.preview")]
              })
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
              className: "link",
              to: `/manage/${made.token}#${made.manageToken}`,
              children: t("Manage or remove it")
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
              type: "button",
              className: "link",
              onClick: () => {
                setMade(null), setD(newDraft(lang)), setStep(0);
              },
              children: t("greeting.createOwn")
            })
          ]
        })
      ]
    }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GreetingCard, {
      card,
      className: "mx-auto w-full max-w-sm rounded-3xl shadow-lift"
    })]
  }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
    title: t("nav.create"),
    crumbs: [[t("nav.home"), "/"], [t("nav.create")]]
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "wrap grid items-start gap-x-12 gap-y-6 lg:grid-cols-[1fr_24rem]",
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
      "aria-label": t("Preview"),
      className: "z-10 lg:sticky lg:top-24 lg:order-2",
      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
        type: "button",
        onClick: () => setOpen(!open),
        "aria-expanded": open,
        className: "mb-2 flex min-h-11 items-center gap-2 font-semibold lg:hidden",
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: open ? "rotate-180" : "" }), t(open ? "Hide the preview" : "Show the preview")]
      }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: open ? "" : "max-lg:hidden",
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "relative mx-auto max-w-64 overflow-hidden rounded-3xl shadow-lift sm:max-w-80 lg:max-w-none",
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GreetingCard, {
            card,
            live: play > 0 || last,
            playKey: play
          }, play), (play > 0 || last) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Effects, {
            design: d.design,
            playing: !0,
            playKey: play
          })]
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
          className: "mt-3 text-center",
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
            variant: "outline",
            size: "sm",
            onClick: () => setPlay(play + 1),
            children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {}), t("Play it")]
          })
        })]
      })]
    }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "min-w-0",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepTabs, {
          t,
          steps: STEPS,
          current: step,
          done: (i) => i <= step || !Object.keys(gaps).some((k) => Number(k) < i),
          onGo: go
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
          ref: heading,
          tabIndex: -1,
          className: "mt-6 mb-4 scroll-mt-24 text-3xl outline-none",
          children: t(HEADINGS[step])
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
          noValidate: !0,
          onSubmit: (e) => {
            e.preventDefault(), !busy && (last ? create() : go(step + 1));
          },
          children: [
            step === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OccasionStep, {
              d,
              festivals,
              onPick: (f) => setD((x) => withFestival(x, f))
            }),
            step === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TemplateStep, {
              d,
              first,
              onPick: (x) => setD((old) => withTemplate(old, x))
            }),
            step === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageStep, {
              d,
              set,
              errors
            }),
            step === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NamesForm, {
              value: d,
              onChange: (v) => set({
                senderName: v.senderName,
                senderPhone: v.senderPhone,
                showPhone: v.showPhone,
                recipientName: v.recipientName
              }),
              errors
            }),
            step === 4 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StyleStep, {
              d,
              set,
              errors,
              own: festivals.find((f) => f.slug === d.festival)?.scene
            }),
            last && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "space-y-6",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
                  className: "grid gap-x-6 gap-y-2 sm:grid-cols-[auto_1fr]",
                  children: [
                    [t("From"), d.senderName],
                    [t("To"), d.recipientName || t("Anyone")],
                    [t("Phone"), d.showPhone && d.senderPhone ? d.senderPhone : t("Not shown and not saved")],
                    [t("Message"), d.message]
                  ].map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "contents",
                    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
                      className: "text-muted",
                      children: k
                    }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
                      className: "break-words whitespace-pre-line max-sm:mb-2",
                      children: v
                    })]
                  }, k))
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
                  label: t("How long should the link work?"),
                  value: String(d.expiryDays),
                  onChange: (v) => set({ expiryDays: Number(v) }),
                  options: EXPIRY_DAYS.map((n) => ({
                    value: String(n),
                    label: n ? t("{n} days", { n }) : t("No end date")
                  }))
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                  className: "text-muted",
                  children: [
                    t("Anyone with the link can open the card, put their own name on a copy and pass it on. Yours never changes."),
                    " ",
                    " ",
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rich, {
                      text: t("By creating it you accept the <a>terms</a>."),
                      link: (x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
                        to: "/terms",
                        className: "link",
                        children: x
                      })
                    })
                  ]
                }),
                user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                  variant: "outline",
                  onClick: keep,
                  children: t("Save this design for later")
                })
              ]
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trap, { onChange: (v) => trap.current = v }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "sticky bottom-0 z-10 mt-7 flex gap-3 border-t border-line bg-bg py-3",
              children: [step > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "outline",
                size: "lg",
                onClick: () => setStep(step - 1),
                children: t("common.back")
              }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
                type: ready ? "submit" : "button",
                size: "lg",
                className: "flex-1",
                disabled: busy,
                children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }), t(last ? "forward.submit" : "common.next")]
              })]
            })
          ]
        })
      ]
    })]
  })] });
}
export {
  Create as default,
  loader,
  meta,
  shouldRevalidate
};

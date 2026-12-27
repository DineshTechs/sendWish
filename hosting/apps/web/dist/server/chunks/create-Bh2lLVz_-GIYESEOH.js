import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  Effects,
  SharePanel,
  playMusic,
  stopMusic
} from "./chunk-NSAGPNT6.js";
import "./chunk-TFXCMGZH.js";
import {
  MoreNames,
  SenderName,
  Trap
} from "./chunk-OZWZYZCR.js";
import {
  templateContent
} from "./chunk-2WAIA6R5.js";
import {
  GreetingCard
} from "./chunk-CPNVH4WD.js";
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
} from "./chunk-WXZQNID4.js";
import {
  PageHead
} from "./chunk-743HO3JB.js";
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
  MessageSquareText,
  Palette,
  Play,
  Rich,
  SOLEMN,
  SOUND_NAMES,
  Shuffle,
  Trash,
  UserRound,
  WalletCards,
  __toESM,
  api,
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
  useNavigate,
  useSite,
  useT
} from "./chunk-IBUHTQPL.js";

// apps/web/dist/server/assets/create-Bh2lLVz_.js
var import_react = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
var plainDesign = (f) => ({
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
  autoMessage: !0,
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
  autoMessage: !0,
  caption: null,
  wishId: null
}, isCaption = (d) => !!(d.caption && d.caption.title === d.title && d.caption.message === d.message), hasOwnWords = (d) => !isCaption(d) && (d.ownTitle || !!(d.message && !d.autoMessage)), wordsOf = (d, t) => t.caption ? hasOwnWords(d) ? {} : {
  ...t.caption,
  caption: t.caption,
  ownTitle: !0,
  wishId: null
} : isCaption(d) ? {
  title: t.festival?.greeting ?? "",
  message: "",
  autoMessage: !0,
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
}), KEY = "sw_draft_2", saveDraft = (d) => {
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
            ...isCaption(d) || t.caption && !hasOwnWords(d) ? {} : {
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
    wishId: w.id,
    autoMessage: !1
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
            ownTitle: !0,
            ...isCaption(d) ? { autoMessage: !1 } : {}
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
          onChange: (e) => set({
            message: e.target.value,
            autoMessage: !1
          })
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
var SPECIAL = /* @__PURE__ */ new Set([
  "funny",
  "sarcastic",
  "romantic",
  "business",
  "corporate",
  "professional",
  "customers",
  "colleagues",
  "teachers",
  "parents",
  "children",
  "caption",
  "quotes"
]), JOKES = /* @__PURE__ */ new Set(["funny", "sarcastic"]), without = (items, kinds) => items.filter((w) => !w.categories.some((c) => kinds.has(c.slug)));
function suitable(items) {
  return [
    without(items, SPECIAL),
    without(items, JOKES),
    items
  ].find((x) => x.length) ?? [];
}
async function loadPool(get, festival, lang) {
  let { items } = await get({
    festival,
    wishLang: lang
  }), own = items.length > 0;
  return !own && lang !== "en" && ({ items } = await get({
    festival,
    wishLang: "en"
  })), {
    lang,
    own,
    items: suitable(items).map(({ id, text }) => ({
      id,
      text
    }))
  };
}
function withMessage(d, pool, general) {
  if (!pool || !d.autoMessage || isCaption(d) || pool.lang !== d.lang || pool.items.some((w) => w.id === d.wishId && w.text === d.message)) return d;
  let next = !pool.own && general ? {
    message: general,
    wishId: null
  } : pool.items[0] ? {
    message: pool.items[0].text,
    wishId: pool.items[0].id
  } : {
    message: general ?? "",
    wishId: null
  };
  return next.message === d.message && next.wishId === d.wishId ? d : {
    ...d,
    ...next
  };
}
function nextMessage(d, pool) {
  let w = pool.items[(pool.items.findIndex((x) => x.id === d.wishId) + 1) % pool.items.length];
  return w ? {
    message: w.text,
    wishId: w.id
  } : {};
}
function Maker({ occasion, start, pool: firstPool, cards, chosen, saved }) {
  let t = useT(), { lang } = useLocale(), { user } = useAccount(), general = (d2) => occasion.kind !== "PERSONAL" && d2.lang === lang ? t("With warm wishes to you and your family today.") : null, [pool, setPool] = (0, import_react.useState)(firstPool), [d, setD] = (0, import_react.useState)(() => withMessage(start, firstPool, general(start))), [part, setPart] = (0, import_react.useState)(null), [errors, setErrors] = (0, import_react.useState)({}), [busy, setBusy] = (0, import_react.useState)(!1), [ready, setReady] = (0, import_react.useState)(!1);
  (0, import_react.useEffect)(() => setReady(!0), []);
  let [made, setMade] = (0, import_react.useState)(null), [play, setPlay] = (0, import_react.useState)(0), form = (0, import_react.useRef)(null), trap = (0, import_react.useRef)(""), set = (change) => setD((x) => ({
    ...x,
    ...change
  }));
  (0, import_react.useEffect)(() => {
    let draft = readDraft();
    draft && !chosen && !saved && draft.festival === start.festival && (draft.lang === start.lang || !draft.autoMessage) ? setD(draft) : draft && set({
      senderName: draft.senderName,
      senderPhone: draft.senderPhone,
      showPhone: draft.showPhone,
      recipientName: draft.recipientName
    });
    let typed = form.current?.elements.namedItem("senderName")?.value;
    typed && set({ senderName: typed }), saved && api("/me/designs").then(({ items }) => {
      let s = items.find((i) => i.id === saved);
      s && set({
        title: s.title,
        ownTitle: !0,
        message: s.message,
        autoMessage: !1,
        lang: s.lang,
        design: s.design,
        template: null,
        backgroundUrl: null
      });
    }, () => {
    });
  }, [
    chosen,
    saved,
    start
  ]), (0, import_react.useEffect)(() => {
    made || saveDraft(d);
  }, [d, made]), (0, import_react.useEffect)(() => {
    user?.senderName && setD((x) => x.senderName ? x : {
      ...x,
      senderName: user.senderName,
      senderPhone: user.senderPhone ?? ""
    });
  }, [user]), (0, import_react.useEffect)(() => {
    if (d.ownTitle) return;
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
  let have = pool?.lang;
  (0, import_react.useEffect)(() => {
    if (have === d.lang) return;
    let live = !0;
    return loadPool((query) => api("/wishes", { query: {
      ...query,
      lang
    } }), d.festival, d.lang).then((p) => live && setPool(p), () => {
    }), () => {
      live = !1;
    };
  }, [
    have,
    d.festival,
    d.lang,
    lang
  ]);
  let words = general(d);
  (0, import_react.useEffect)(() => setD((x) => withMessage(x, pool, words)), [
    pool,
    words,
    d.message,
    d.autoMessage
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
  let show = (p) => {
    setPart(p), requestAnimationFrame(() => document.getElementById(`part-${p}`)?.scrollIntoView({
      block: "start",
      behavior: "smooth"
    }));
  }, toName = () => requestAnimationFrame(() => form.current?.elements.namedItem("senderName")?.focus()), create = async () => {
    if (!d.title.trim() || !d.message.trim())
      return toast.error(t("Add a heading and a message")), show("words");
    if (!d.senderName.trim()) {
      setErrors({ senderName: t("Add your name") }), toName();
      return;
    }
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
      }), saveDraft({
        ...newDraft(lang),
        senderName: d.senderName
      }), setMade(r), window.scrollTo({ top: 0 });
    } catch (e) {
      let { fields = {}, message } = e;
      setErrors(fields), toast.error(message), fields.senderName ? toName() : fields.message || fields.title ? show("words") : (fields.senderPhone || fields.recipientName) && show("more");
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
  }, card = toCard(d, t);
  if (made) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
              className: "link",
              to: "/create",
              children: t("greeting.createOwn")
            })
          ]
        })
      ]
    }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GreetingCard, {
      card,
      className: "mx-auto w-full max-w-sm rounded-3xl shadow-lift"
    })]
  });
  let section = (id, Icon, label, body) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    id: `part-${id}`,
    className: "scroll-mt-24 border-t border-line",
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
      type: "button",
      disabled: !ready,
      "aria-expanded": part === id,
      onClick: () => part === id ? setPart(null) : show(id),
      className: "flex min-h-14 w-full items-center gap-3 text-start text-lg hover:text-accent",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
          className: "size-5 shrink-0 text-accent",
          "aria-hidden": !0
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
          className: "flex-1",
          children: label
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
          className: part === id ? "rotate-180" : "",
          "aria-hidden": !0
        })
      ]
    }) }), part === id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
      className: "pt-1 pb-6",
      children: body()
    })]
  });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
    title: occasion.name,
    crumbs: [
      [t("nav.home"), "/"],
      [t("nav.create"), "/create"],
      [occasion.name]
    ],
    lead: t("Your card is ready. Add your name and get the link.")
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "wrap grid items-start gap-x-12 gap-y-6 lg:grid-cols-[1fr_24rem]",
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
      "aria-label": t("Preview"),
      className: "lg:sticky lg:top-24 lg:order-2",
      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "relative mx-auto max-w-60 overflow-hidden rounded-3xl shadow-lift sm:max-w-80 lg:max-w-none",
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GreetingCard, {
          card,
          live: play > 0,
          playKey: play
        }, play), play > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Effects, {
          design: d.design,
          playing: !0,
          playKey: play
        })]
      }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "mt-3 flex flex-wrap justify-center gap-2",
        children: [d.autoMessage && !isCaption(d) && pool && pool.items.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
          variant: "outline",
          size: "sm",
          onClick: () => set(nextMessage(d, pool)),
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shuffle, {}), t("Another message")]
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
          variant: "outline",
          size: "sm",
          onClick: () => setPlay(play + 1),
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {}), t("Play it")]
        })]
      })]
    }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
      ref: form,
      noValidate: !0,
      className: "min-w-0",
      onSubmit: (e) => {
        e.preventDefault(), busy || create();
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SenderName, {
          value: d.senderName,
          onChange: (senderName) => set({ senderName }),
          error: errors.senderName
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
          className: "mt-8 mb-2 text-2xl",
          children: t("Change anything you like")
        }),
        section("words", MessageSquareText, t("Message"), () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageStep, {
          d,
          set,
          errors
        })),
        section("card", WalletCards, t("Choose a card"), () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TemplateStep, {
          d,
          first: cards && {
            festival: start.festival,
            items: cards
          },
          onPick: (x) => setD((old) => withTemplate(old, x))
        })),
        section("style", Palette, t("Colours, sound and photo"), () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StyleStep, {
          d,
          set,
          errors,
          own: occasion.scene
        })),
        section("more", UserRound, t("Who it is for, your phone number and more"), () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "space-y-6",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoreNames, {
              value: d,
              onChange: set,
              errors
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
            user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
              variant: "outline",
              onClick: keep,
              children: t("Save this design for later")
            })
          ]
        })),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
          className: "border-t border-line pt-4 text-[.95rem] text-muted",
          children: [
            t("Anyone with the link can open the card, put their own name on a copy and pass it on. Yours never changes."),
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
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trap, { onChange: (v) => trap.current = v }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
          className: "sticky bottom-0 z-10 bg-bg py-3",
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
            type: ready ? "submit" : "button",
            size: "lg",
            className: "w-full",
            disabled: busy,
            children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }), t(busy ? "forward.creating" : "forward.submit")]
          })
        })
      ]
    })]
  })] });
}
function OccasionPicker({ festivals }) {
  let t = useT(), [q, setQ] = (0, import_react.useState)(""), word = q.trim().toLowerCase(), soon = festivals.filter((f) => [f.name, f.greeting].some((x) => x.toLowerCase().includes(word))).sort((a, b) => (a.next?.daysAway ?? 500) - (b.next?.daysAway ?? 500)), dated = soon.filter((f) => f.kind !== "PERSONAL"), groups = word ? [["", soon]] : [
    [t("Upcoming"), dated.slice(0, 6)],
    [t("Any day"), soon.filter((f) => f.kind === "PERSONAL")],
    [t("All occasions"), dated.slice(6)]
  ];
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
      type: "search",
      "aria-label": t("Find an occasion"),
      placeholder: t("Find an occasion"),
      value: q,
      onChange: (e) => setQ(e.target.value)
    }),
    groups.map(([name, items]) => items.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
      "aria-label": name || t("Occasion"),
      className: "mt-7",
      children: [name && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
        className: "mb-3 text-2xl",
        children: name
      }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
        className: "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6",
        children: items.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
          to: `/create?festival=${f.slug}`,
          className: "block h-full overflow-hidden rounded-xl border border-line hover:border-accent",
          children: [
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
        }) }, f.slug))
      })]
    }, name)),
    soon.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
      className: "mt-4 text-muted",
      children: t("No occasion by that name. Try another spelling.")
    })
  ] });
}
async function loader(args) {
  let url = new URL(args.request.url), q = url.searchParams, lang = langOf(args.request), saved = q.get("design"), skip = (p) => p.catch(() => null), [template, wishes] = await Promise.all([q.get("template") ? skip(load(args, `/templates/${encodeURIComponent(q.get("template"))}`)) : null, q.get("wish") ? skip(load(args, "/wishes", { ids: q.get("wish") })) : null]), wish = wishes?.items[0] ?? null, slug = q.get("festival") ?? wish?.festival.slug ?? template?.festival?.slug, [f, cards, pool] = slug ? await Promise.all([
    skip(load(args, `/festivals/${encodeURIComponent(slug)}`)),
    skip(load(args, "/templates", { festival: slug })),
    wish ? null : skip(loadPool((x) => load(args, "/wishes", x), slug, lang))
  ]) : [
    null,
    null,
    null
  ];
  if (!f) return {
    key: url.search,
    saved,
    festivals: (await load(args, "/festivals")).items,
    maker: null
  };
  let start = withFestival(newDraft(lang), f), first = template ?? cards?.items[0];
  return first && (start = withTemplate(start, first)), wish && (start = {
    ...start,
    message: wish.text,
    wishId: wish.id,
    lang: wish.lang,
    autoMessage: !1
  }), {
    key: url.search,
    saved,
    festivals: null,
    maker: {
      occasion: {
        slug: f.slug,
        name: f.name,
        scene: f.scene,
        kind: f.kind
      },
      start,
      pool,
      cards: cards?.items ?? null,
      chosen: !!(template || wish),
      saved
    }
  };
}
var shouldRevalidate = ({ currentUrl, nextUrl }) => currentUrl.search !== nextUrl.search, meta = ({ url, t }) => ({
  title: t("Create a greeting card"),
  description: t("Choose an occasion, a card and a message, add your name and get a link to share on WhatsApp. No account needed."),
  canonical: "/create",
  noindex: url.search !== ""
});
function Create() {
  let { festivals, maker, saved, key } = useLoaderData(), t = useT(), navigate = useNavigate();
  return (0, import_react.useEffect)(() => {
    !saved || maker || api("/me/designs").then(({ items }) => {
      let s = items.find((i) => i.id === saved);
      s && navigate(`?${new URLSearchParams({
        festival: s.festival,
        design: saved
      })}`, { replace: !0 });
    }, () => {
    });
  }, [
    saved,
    maker,
    navigate
  ]), maker ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maker, { ...maker }, key) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
    title: t("What are you celebrating?"),
    crumbs: [[t("nav.home"), "/"], [t("nav.create")]],
    lead: t("Tap an occasion and your card is made for you.")
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    className: "wrap",
    children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OccasionPicker, { festivals })
  })] });
}
export {
  Create as default,
  loader,
  meta,
  shouldRevalidate
};

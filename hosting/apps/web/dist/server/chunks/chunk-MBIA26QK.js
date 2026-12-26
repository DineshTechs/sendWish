import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  Button,
  DateText,
  Link,
  __toESM,
  cn,
  require_jsx_runtime,
  tile,
  useLocale,
  useRelative,
  useT
} from "./chunk-UQYGPTOV.js";

// apps/web/dist/server/assets/festival-card-BILcYPbw.js
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1), pictureUrl = (slug, lang, n = 0) => `/images/${lang === "en" ? "" : `${lang}/`}${slug}-wishes${n ? `-${n}` : ""}.jpg`;
function Pictures({ f, count }) {
  let t = useT(), { lang } = useLocale();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
    className: "grid grid-cols-2 gap-4 md:grid-cols-4",
    children: Array.from({ length: Math.min(4, count) }, (_, i) => i + 1).map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
      src: pictureUrl(f.slug, lang, n),
      alt: `${f.greeting}: ${t("{name} pictures", { name: f.name })} ${n}`,
      width: 1080,
      height: 1350,
      loading: "lazy",
      decoding: "async",
      className: "aspect-[4/5] w-full rounded-2xl bg-tint object-cover"
    }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
      href: pictureUrl(f.slug, lang, n),
      download: !0,
      className: "link inline-flex min-h-11 items-center",
      children: [t("Save picture"), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
        className: "sr-only",
        children: [" ", n]
      })]
    })] }, n))
  });
}
var Picture = ({ f, className, eager }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
  src: f.image ?? tile(f.scene, f.palette),
  alt: "",
  width: 480,
  height: 360,
  loading: eager ? "eager" : "lazy",
  decoding: "async",
  className: cn("w-full bg-tint object-cover", className)
}), CONFIDENCE = {
  EXPECTED: ["Expected", "Depends on the sighting of the moon"],
  CALCULATED: ["Calculated", "Worked out from the positions of the Sun and the Moon"],
  VERIFIED: ["Confirmed", "Entered by an editor from a published source"]
};
function Confidence({ date }) {
  let t = useT(), c = CONFIDENCE[date.confidence];
  return c ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
    title: t(c[1]),
    className: "rounded-full border border-line px-2 py-0.5 text-[.8rem] text-muted",
    children: t(c[0])
  }) : null;
}
function FestivalCard({ f, date = f.next, eager }) {
  let t = useT(), relative = useRelative();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
    className: "group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface shadow-soft transition-shadow hover:shadow-lift",
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "relative overflow-hidden",
      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Picture, {
        f,
        eager,
        className: "aspect-[4/3] transition-transform duration-500 group-hover:scale-[1.04]"
      }), date && date.daysAway <= 60 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
        className: "absolute start-3 top-3 rounded-full bg-white px-3 py-1 text-[.92rem] font-semibold text-[#2a1033]",
        children: relative(date.daysAway)
      })]
    }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "flex flex-1 flex-col p-4",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
          className: "text-[1.45rem]",
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
            to: `/festivals/${f.slug}`,
            className: "after:absolute after:inset-0 after:content-['']",
            children: f.name
          })
        }),
        date && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
          className: "mt-1 flex flex-wrap items-center gap-2 font-semibold text-gold-ink",
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateText, {
            date: date.date,
            end: date.endDate,
            style: "medium"
          }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confidence, { date })]
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          className: "mt-1.5 line-clamp-2 text-muted",
          children: f.summary
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "relative z-10 mt-auto flex flex-wrap gap-2 pt-4",
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            asChild: !0,
            size: "sm",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
              to: `/create?festival=${f.slug}`,
              children: t("common.createWish")
            })
          }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            asChild: !0,
            size: "sm",
            variant: "outline",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
              to: `/festivals/${f.slug}`,
              "aria-label": t("Explore {name}", { name: f.name }),
              children: t("Explore")
            })
          })]
        })
      ]
    })]
  });
}

export {
  pictureUrl,
  Pictures,
  Picture,
  Confidence,
  FestivalCard
};

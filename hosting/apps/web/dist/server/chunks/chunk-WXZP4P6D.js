import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  GreetingCard
} from "./chunk-XC7366O5.js";
import {
  Button,
  Heart,
  Link,
  __toESM,
  cn,
  require_jsx_runtime,
  useAccount,
  useLocale,
  useT
} from "./chunk-ZILCCBIF.js";

// apps/web/dist/server/assets/template-card-DNaHLdlN.js
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1), TYPES = {
  STATIC: "Still",
  ANIMATED: "Animated",
  INTERACTIVE: "Opens like a letter",
  FULLSCREEN: "Full screen",
  IMAGE: "Photo"
}, templateContent = (t, say, lang) => ({
  title: t.caption?.title ?? t.festival?.greeting ?? say("Best wishes"),
  message: t.caption?.message || t.sample || say("Your message goes here."),
  senderName: say("forward.name"),
  lang,
  design: t.design,
  backgroundUrl: t.backgroundUrl
});
function TemplateCard({ t }) {
  let tr = useT(), { lang } = useLocale(), name = lang === "en" || !t.festival ? t.name : `${t.festival.name}: ${tr(t.style.name)}`, { isSaved, toggleSaved } = useAccount(), saved = isSaved("template", t.slug), to = `/create?${new URLSearchParams({
    ...t.festival ? { festival: t.festival.slug } : {},
    template: t.slug
  })}`;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
    className: "group relative",
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
      className: "overflow-hidden rounded-card shadow-soft transition-[translate,box-shadow] duration-300 group-hover:-translate-y-1 group-hover:shadow-lift",
      "aria-hidden": !0,
      inert: !0,
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GreetingCard, { card: templateContent(t, tr, lang) })
    }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "mt-3 flex items-start justify-between gap-2",
      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "min-w-0",
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
          className: "font-sans text-lg leading-snug font-semibold",
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
            to,
            className: "after:absolute after:inset-0 after:content-['']",
            "aria-label": tr("Personalize {name}", { name }),
            children: name
          })
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
          className: "text-[.92rem] text-muted",
          children: [
            tr(t.style.name),
            ", ",
            tr(TYPES[t.type] ?? "")
          ]
        })]
      }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
        variant: "ghost",
        size: "icon",
        className: "relative z-10 -mt-1.5 -me-2",
        onClick: () => toggleSaved("template", t.slug),
        "aria-pressed": saved,
        "aria-label": `${tr("common.save")}: ${name}`,
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: cn(saved && "fill-accent text-accent") })
      })]
    })]
  });
}
var TemplateGrid = ({ items }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
  className: "grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4",
  children: items.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TemplateCard, { t }, t.slug))
});

export {
  templateContent,
  TemplateGrid
};

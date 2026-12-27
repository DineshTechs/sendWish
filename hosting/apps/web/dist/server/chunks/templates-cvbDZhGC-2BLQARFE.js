import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  TemplateGrid
} from "./chunk-VXRUKYYV.js";
import "./chunk-WJYBIWL5.js";
import "./chunk-TSNBZFDV.js";
import {
  Select
} from "./chunk-XRQHABQN.js";
import {
  Empty,
  PageHead,
  Pages
} from "./chunk-WOIAMWN7.js";
import {
  Link,
  __toESM,
  cn,
  crumbsLd,
  load,
  require_jsx_runtime,
  useLoaderData,
  useNavigate,
  useSearchParams,
  useT
} from "./chunk-4XMZKSJO.js";

// apps/web/dist/server/assets/templates-cvbDZhGC.js
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
async function loader(args) {
  let q = new URL(args.request.url).searchParams, slug = args.params.slug, [templates, styles, festivals] = await Promise.all([
    load(args, "/templates", {
      festival: slug,
      style: q.get("style"),
      page: q.get("page")
    }),
    load(args, "/template-styles"),
    load(args, "/festivals")
  ]), festival = festivals.items.find((f) => f.slug === slug);
  if (slug && !festival) throw new Response("Festival not found", { status: 404 });
  return {
    templates,
    styles: styles.items,
    style: q.get("style") ?? "",
    festival: festival && {
      slug: festival.slug,
      name: festival.name,
      langs: festival.langs
    },
    festivals: festivals.items.map((f) => ({
      slug: f.slug,
      name: f.name
    })).sort((a, b) => a.name.localeCompare(b.name))
  };
}
var meta = ({ data: d, address, t, lang }) => {
  let base = d.festival ? `/greeting-templates/${d.festival.slug}` : "/greeting-templates", page = d.templates.page > 1 ? `?page=${d.templates.page}` : "";
  return {
    title: (d.festival ? t("{name} greeting card templates", { name: d.festival.name }) : t("Greeting card templates")) + (page ? `, ${t("Page {n}", { n: d.templates.page })}` : ""),
    description: `${d.festival ? `${d.festival.name}: ` : ""}${t("{n} free card designs. Choose one, add your name and message, and send the link on WhatsApp.", { n: d.templates.total })}`,
    langs: d.festival?.langs,
    image: d.festival ? `/og/festival/${d.festival.slug}.jpg${lang === "en" ? "" : `?lang=${lang}`}` : void 0,
    canonical: base + page,
    noindex: !!d.style,
    jsonLd: [crumbsLd([
      [t("nav.home"), "/"],
      [t("nav.templates"), "/greeting-templates"],
      ...d.festival ? [[d.festival.name, base]] : []
    ], address)]
  };
};
function Templates() {
  let t = useT(), d = useLoaderData(), navigate = useNavigate(), [, setParams] = useSearchParams(), chip = "rounded-full border px-4 py-2 whitespace-nowrap transition-colors";
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
    title: d.festival ? t("{name} cards", { name: d.festival.name }) : t("Greeting cards"),
    lead: t("Pick a design, make it yours and send the link. Every card can be passed on by whoever receives it."),
    crumbs: [[t("nav.home"), "/"], ...d.festival ? [[t("nav.templates"), "/greeting-templates"], [d.festival.name]] : [[t("nav.templates")]]]
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "wrap",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex flex-wrap items-center gap-3",
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
          "aria-label": t("Occasion"),
          className: "w-auto min-w-52",
          value: d.festival?.slug ?? "",
          onChange: (e) => navigate(e.target.value ? `/greeting-templates/${e.target.value}` : "/greeting-templates"),
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
            value: "",
            children: t("All occasions")
          }), d.festivals.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
            value: f.slug,
            children: f.name
          }, f.slug))]
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
          className: "no-bar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0",
          role: "group",
          "aria-label": t("Style"),
          children: [{
            slug: "",
            name: t("All styles")
          }, ...d.styles].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
            type: "button",
            "aria-pressed": s.slug === d.style,
            onClick: () => setParams(s.slug ? { style: s.slug } : {}, { preventScrollReset: !0 }),
            className: cn(chip, s.slug === d.style ? "border-accent bg-accent text-on-accent" : "border-line hover:border-accent"),
            children: t(s.name)
          }, s.slug))
        })]
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "mt-6 mb-4 text-muted",
        role: "status",
        children: t(d.templates.total === 1 ? "1 design" : "{n} designs", { n: d.templates.total })
      }),
      d.templates.items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
        title: t("No design in this style yet"),
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
          className: "link",
          to: d.festival ? `/greeting-templates/${d.festival.slug}` : "/greeting-templates",
          children: t("See the other styles")
        })
      }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TemplateGrid, { items: d.templates.items }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pages, {
        page: d.templates.page,
        pages: d.templates.pages
      })
    ]
  })] });
}
export {
  Templates as default,
  loader,
  meta
};

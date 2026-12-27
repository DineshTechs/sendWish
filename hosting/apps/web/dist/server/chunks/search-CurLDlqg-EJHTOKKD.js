import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  FestivalCard
} from "./chunk-UYPPA2BC.js";
import {
  WishCard
} from "./chunk-JW726N45.js";
import {
  TemplateGrid
} from "./chunk-2WAIA6R5.js";
import "./chunk-CPNVH4WD.js";
import "./chunk-TSNBZFDV.js";
import {
  Empty,
  PageHead,
  Section
} from "./chunk-743HO3JB.js";
import {
  Link,
  SearchBox,
  __toESM,
  load,
  require_jsx_runtime,
  useLoaderData,
  useT
} from "./chunk-IBUHTQPL.js";

// apps/web/dist/server/assets/search-CurLDlqg.js
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1), loader = (args) => load(args, "/search", { q: new URL(args.request.url).searchParams.get("q") }), meta = ({ data, t }) => ({
  title: data.q ? `${t("nav.search")}: ${data.q}` : t("nav.search"),
  noindex: !0
});
function Search() {
  let t = useT(), d = useLoaderData(), none = !d.festivals.length && !d.wishes.items.length && !d.pages.length;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
      title: d.q ? t("Results for \u201C{q}\u201D", { q: d.q }) : t("nav.search"),
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchBox, {
        initial: d.q,
        className: "mt-5 max-w-xl"
      }, d.q)
    }),
    none && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
      className: "wrap",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
        title: d.q ? t("Nothing found") : t("What are you looking for?"),
        children: t("Try the name of a festival, or a word from a message such as \u201Clight\u201D or \u201Cfamily\u201D.")
      })
    }),
    d.festivals.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      title: t("Festivals"),
      className: "pt-4",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-4",
        children: d.festivals.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FestivalCard, { f }, f.slug))
      })
    }),
    d.wishes.items.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      title: t("Messages"),
      more: `/wishes?q=${encodeURIComponent(d.q)}`,
      moreLabel: t("common.seeAll"),
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
        children: d.wishes.items.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WishCard, { w }, w.id))
      })
    }),
    d.templates.items.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      title: t("Cards"),
      more: `/greeting-templates/${d.festivals[0].slug}`,
      moreLabel: t("common.seeAll"),
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TemplateGrid, { items: d.templates.items.slice(0, 4) })
    }),
    d.pages.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      title: t("Reading"),
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
        className: "space-y-4",
        children: d.pages.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
          className: "link text-xl",
          to: p.type === "ARTICLE" ? `/articles/${p.slug}` : `/${p.slug}`,
          children: p.title
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          className: "text-muted",
          children: p.summary
        })] }, p.slug))
      })
    })
  ] });
}
export {
  Search as default,
  loader,
  meta
};

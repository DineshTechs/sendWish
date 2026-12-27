import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  Markdown
} from "./chunk-CZRNKNJR.js";
import {
  PageHead
} from "./chunk-UEUYF7B6.js";
import {
  DateText,
  __toESM,
  crumbsLd,
  load,
  require_jsx_runtime,
  useLoaderData,
  useT
} from "./chunk-ZILCCBIF.js";

// apps/web/dist/server/assets/article-jlFl3wrs.js
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
async function loader(args) {
  let p = await load(args, `/pages/${args.params.slug}`);
  if (p.type !== "ARTICLE") throw new Response("Article not found", { status: 404 });
  return p;
}
var meta = ({ data: p, address, site, t }) => ({
  langs: [],
  title: p.seoTitle ?? p.title,
  description: p.seoDescription ?? p.summary,
  type: "article",
  jsonLd: [crumbsLd([
    [t("nav.home"), "/"],
    [t("Articles"), "/articles"],
    [p.title, `/articles/${p.slug}`]
  ], address), {
    "@type": "Article",
    headline: p.title,
    description: p.summary,
    image: `${site.url}/og/site.jpg`,
    dateModified: p.updatedAt,
    publisher: {
      "@type": "Organization",
      name: site.siteName,
      logo: `${site.url}/icon-512.png`
    }
  }]
});
function Article() {
  let t = useT(), p = useLoaderData();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
    title: p.title,
    lead: p.summary,
    crumbs: [
      [t("nav.home"), "/"],
      [t("Articles"), "/articles"],
      [p.title]
    ]
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "wrap",
    lang: "en",
    dir: "ltr",
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Markdown, { text: p.body }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
      className: "mt-10 text-muted",
      children: [
        t("Updated"),
        " ",
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateText, { date: p.updatedAt })
      ]
    })]
  })] });
}
export {
  Article as default,
  loader,
  meta
};

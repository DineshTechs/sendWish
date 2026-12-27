import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  WishCard
} from "./chunk-GW5VDEKZ.js";
import {
  TemplateGrid
} from "./chunk-VXRUKYYV.js";
import "./chunk-WJYBIWL5.js";
import "./chunk-TSNBZFDV.js";
import {
  PageHead,
  Pages,
  Section
} from "./chunk-WOIAMWN7.js";
import {
  Link,
  __toESM,
  crumbsLd,
  langOf,
  load,
  require_jsx_runtime,
  useLoaderData,
  useT
} from "./chunk-4XMZKSJO.js";

// apps/web/dist/server/assets/memes-BkzBmykw.js
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
async function loader(args) {
  let page = new URL(args.request.url).searchParams.get("page"), [cards, wishes] = await Promise.all([load(args, "/templates", {
    style: "meme",
    page
  }), load(args, "/wishes", {
    category: "sarcastic",
    wishLang: langOf(args.request)
  })]);
  return {
    cards,
    wishes: wishes.items.slice(0, 9)
  };
}
var meta = ({ data: d, address, t }) => {
  let page = d.cards.page > 1 ? `?page=${d.cards.page}` : "";
  return {
    title: t("Funny festival memes and sarcastic wishes") + (page ? `, ${t("Page {n}", { n: d.cards.page })}` : ""),
    description: t("Original memes for festivals, birthdays and ordinary mornings. Change the words, add your own photo and send the link on WhatsApp."),
    canonical: `/memes${page}`,
    jsonLd: [crumbsLd([[t("nav.home"), "/"], [t("Memes"), "/memes"]], address)]
  };
};
function Memes() {
  let t = useT(), d = useLoaderData();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
      title: t("Memes"),
      lead: t("Pick one, change the words or put your own photo in it, and send it with your name."),
      crumbs: [[t("nav.home"), "/"], [t("Memes")]]
    }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "wrap",
      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TemplateGrid, { items: d.cards.items }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pages, {
        page: d.cards.page,
        pages: d.cards.pages
      })]
    }),
    d.wishes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      id: "sarcastic",
      title: t("Sarcastic wishes"),
      more: "/wishes?category=sarcastic",
      moreLabel: t("common.seeAll"),
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
        children: d.wishes.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WishCard, { w }, w.id))
      })
    }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
      className: "wrap mt-8",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
        className: "link",
        to: "/greeting-templates",
        children: t("See all greeting cards")
      })
    })
  ] });
}
export {
  Memes as default,
  loader,
  meta
};

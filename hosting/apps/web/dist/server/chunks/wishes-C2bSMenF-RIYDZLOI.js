import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  WishBrowser,
  wishQuery
} from "./chunk-67SBD76W.js";
import "./chunk-YJUUSEUB.js";
import "./chunk-R6YGZBR2.js";
import {
  PageHead
} from "./chunk-VKBDA46P.js";
import {
  Link,
  __toESM,
  crumbsLd,
  load,
  require_jsx_runtime,
  useLoaderData,
  useT
} from "./chunk-UGL56YRG.js";

// apps/web/dist/server/assets/wishes-C2bSMenF.js
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
async function loader(args) {
  let festival = new URL(args.request.url).searchParams.get("festival"), query = wishQuery(args.request), { page, ...filters } = query, plain = !festival && !Object.values(filters).some(Boolean), [wishes, categories, festivals, groups] = await Promise.all([
    load(args, "/wishes", {
      ...query,
      festival
    }),
    load(args, "/wish-categories"),
    load(args, "/festivals"),
    plain ? load(args, "/wishes/by-date", { page }) : null
  ]), date = (f) => f.kind !== "PERSONAL" && f.next ? f.next.date : "9999";
  return festivals.items.sort((a, b) => date(a).localeCompare(date(b))), {
    groups,
    wishes,
    categories: categories.items,
    festivals: festivals.items.map((f) => ({
      slug: f.slug,
      name: f.name,
      wishesPath: f.wishesPath,
      isMajor: f.isMajor,
      anyDay: f.kind === "PERSONAL"
    }))
  };
}
var meta = ({ data, address, url, t }) => {
  let at = (data.groups ?? data.wishes).page, page = at > 1 ? `?page=${at}` : "";
  return {
    title: t("Festival wishes and messages") + (page ? `, ${t("Page {n}", { n: at })}` : ""),
    description: t("{n} original wishes for festivals, birthdays and everyday moments. Copy one, share it or put it on a card.", { n: data.wishes.total }),
    canonical: `/wishes${page}`,
    noindex: [...url.searchParams.keys()].some((k) => k !== "page"),
    jsonLd: [crumbsLd([[t("nav.home"), "/"], [t("nav.wishes"), "/wishes"]], address)]
  };
};
function Wishes() {
  let t = useT(), d = useLoaderData();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageHead, {
    title: t("Wishes and messages"),
    lead: t("Written for UtsavWish. Copy one, change a word or two, or put it on a card with your name."),
    crumbs: [[t("nav.home"), "/"], [t("nav.wishes")]],
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
        className: "mt-5 flex flex-wrap gap-2",
        children: d.festivals.filter((f) => !f.anyDay).slice(0, 12).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
          to: f.wishesPath,
          className: "inline-block rounded-full border border-line px-4 py-1.5 hover:border-accent hover:text-accent",
          children: f.name
        }) }, f.slug))
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
        className: "mt-7 text-xl",
        children: t("For any day")
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
        className: "mt-3 flex flex-wrap gap-2",
        children: d.festivals.filter((f) => f.anyDay).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
          to: f.wishesPath,
          className: "inline-block rounded-full border border-line px-4 py-1.5 hover:border-accent hover:text-accent",
          children: f.name
        }) }, f.slug))
      })
    ]
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WishBrowser, {
    data: d.wishes,
    groups: d.groups,
    categories: d.categories,
    festivals: d.festivals
  })] });
}
export {
  Wishes as default,
  loader,
  meta
};

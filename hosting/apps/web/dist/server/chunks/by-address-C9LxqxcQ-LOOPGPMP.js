import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  Markdown
} from "./chunk-5F3MNUS2.js";
import {
  Pictures
} from "./chunk-UYPPA2BC.js";
import {
  WishBrowser,
  wishQuery
} from "./chunk-TJOOXFHS.js";
import "./chunk-JW726N45.js";
import "./chunk-WXZQNID4.js";
import {
  PageHead,
  Section
} from "./chunk-743HO3JB.js";
import {
  Button,
  DateText,
  Link,
  __toESM,
  crumbsLd,
  formatDate,
  load,
  require_jsx_runtime,
  splitLang,
  useLoaderData,
  useSite,
  useT
} from "./chunk-IBUHTQPL.js";

// apps/web/dist/server/assets/by-address-C9LxqxcQ.js
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
async function loader(args) {
  let { path } = splitLang(new URL(args.request.url).pathname), found = await load(args, "/resolve", { path });
  if (found.type === "page") return { page: await load(args, `/pages/${found.slug}`) };
  let [festival, wishes, categories] = await Promise.all([
    load(args, `/festivals/${found.slug}`),
    load(args, "/wishes", {
      ...wishQuery(args.request),
      festival: found.slug
    }),
    load(args, "/wish-categories")
  ]);
  return {
    festival,
    wishes,
    categories: categories.items
  };
}
var isMessage = (f) => f.kind === "PERSONAL" && f.wishesPath.endsWith("-messages"), meta = ({ data, address, url, t, lang }) => {
  if (data.page) return {
    title: data.page.seoTitle ?? data.page.title,
    description: data.page.seoDescription ?? data.page.summary,
    langs: []
  };
  let { festival: f, wishes: w } = data, page = w.page > 1 ? `?page=${w.page}` : "";
  return {
    title: (isMessage(f) ? t("{name}: messages and cards", { name: f.name }) : t("{name} wishes and messages", { name: f.name })) + (page ? `, ${t("Page {n}", { n: w.page })}` : ""),
    description: isMessage(f) ? `${f.summary} ${t("Copy a message, share it on WhatsApp or make a card with your name.")}` : t("{name} wishes for family, friends and colleagues. Copy one, share it on WhatsApp or make a card with your name.", { name: f.name }) + (f.next && f.kind !== "PERSONAL" ? ` ${f.name}: ${formatDate(f.next.date, "long", lang)}.` : ""),
    image: `/og/festival/${f.slug}.jpg${lang === "en" ? "" : `?lang=${lang}`}`,
    langs: f.wishLangs,
    canonical: f.wishesPath + page,
    noindex: f.wishCount < 4 || [...url.searchParams.keys()].some((k) => k !== "page"),
    jsonLd: [crumbsLd([
      [t("nav.home"), "/"],
      [t("nav.wishes"), "/wishes"],
      [f.name, f.wishesPath]
    ], address)]
  };
};
function ByAddress() {
  let d = useLoaderData(), t = useT(), site = useSite();
  if (d.page) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
    title: d.page.title,
    lead: d.page.summary,
    crumbs: [[t("nav.home"), "/"], [d.page.title]]
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "wrap",
    lang: "en",
    dir: "ltr",
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Markdown, { text: d.page.body }), d.page.slug === "contact" && site.contactEmail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
      className: "mt-8 text-xl",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
        className: "link",
        href: `mailto:${site.contactEmail}`,
        children: site.contactEmail
      })
    })]
  })] });
  let { festival: f, wishes, categories } = d;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
      title: isMessage(f) ? f.name : t("{name} wishes", { name: f.name }),
      lead: f.summary,
      crumbs: [
        [t("nav.home"), "/"],
        [t("nav.wishes"), "/wishes"],
        [f.name]
      ],
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "mt-5 flex flex-wrap items-center gap-3",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            asChild: !0,
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
              to: `/create?festival=${f.slug}`,
              children: f.kind === "PERSONAL" ? t("Make a card") : t("common.createWish")
            })
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            asChild: !0,
            variant: "outline",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
              to: `/festivals/${f.slug}`,
              children: t("About {name}", { name: f.name })
            })
          }),
          f.next && f.kind !== "PERSONAL" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateText, {
            date: f.next.date,
            style: "full",
            className: "font-semibold text-gold-ink"
          })
        ]
      })
    }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WishBrowser, {
      data: wishes,
      categories,
      fixed: !0
    }),
    f.templateCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      id: "pictures",
      title: t("{name} pictures", { name: f.name }),
      className: "no-print",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pictures, {
        f,
        count: f.templateCount
      })
    })
  ] });
}
export {
  ByAddress as default,
  loader,
  meta
};

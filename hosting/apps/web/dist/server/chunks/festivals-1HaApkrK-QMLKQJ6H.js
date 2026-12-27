import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  FestivalCard
} from "./chunk-C2LCM5UX.js";
import {
  Input
} from "./chunk-5B7VBOS3.js";
import {
  Empty,
  PageHead
} from "./chunk-UEUYF7B6.js";
import {
  Link,
  Rich,
  __toESM,
  cn,
  crumbsLd,
  load,
  require_jsx_runtime,
  useLoaderData,
  useParams,
  useSearchParams,
  useT
} from "./chunk-ZILCCBIF.js";

// apps/web/dist/server/assets/festivals-1HaApkrK.js
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
async function loader(args) {
  let q = new URL(args.request.url).searchParams.get("q") ?? "", category = args.params.category, [list, categories] = await Promise.all([load(args, "/festivals", {
    category,
    q
  }), load(args, "/festival-categories")]), current = category ? categories.items.find((c) => c.slug === category) : void 0;
  if (category && !current) throw new Response("Category not found", { status: 404 });
  return {
    items: list.items,
    categories: categories.items.filter((c) => c.count > 0),
    current,
    q
  };
}
var meta = ({ data, address, t }) => ({
  title: data.current ? t(data.current.name) : t("All festivals and occasions"),
  description: data.current ? `${t(data.current.description)} ${t("Dates, stories, wishes and greeting cards for {n} occasions.", { n: data.items.length })}` : t("Dates, stories, wishes and greeting cards for {n} occasions.", { n: data.items.length }),
  noindex: !!data.q,
  jsonLd: [crumbsLd([
    [t("nav.home"), "/"],
    [t("nav.festivals"), "/festivals"],
    ...data.current ? [[t(data.current.name), `/festivals/category/${data.current.slug}`]] : []
  ], address), {
    "@type": "ItemList",
    itemListElement: data.items.slice(0, 50).map((f, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: f.name,
      url: address(`/festivals/${f.slug}`)
    }))
  }]
});
function Festivals() {
  let t = useT(), d = useLoaderData(), { category } = useParams(), [, setParams] = useSearchParams(), chip = "inline-block rounded-full border px-4 py-2 whitespace-nowrap transition-colors", sorted = [...d.items].sort((a, b) => (a.next?.daysAway ?? 9999) - (b.next?.daysAway ?? 9999));
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
    title: d.current ? t(d.current.name) : t("Festivals and occasions"),
    lead: d.current ? t(d.current.description) : t("Find out when it is, why it matters and how people celebrate. The next one comes first."),
    crumbs: [[t("nav.home"), "/"], ...d.current ? [[t("nav.festivals"), "/festivals"], [t(d.current.name)]] : [[t("nav.festivals")]]]
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "wrap",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
        role: "search",
        onSubmit: (e) => e.preventDefault(),
        className: "max-w-md",
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
          htmlFor: "ff",
          className: "sr-only",
          children: t("Filter by name")
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
          id: "ff",
          type: "search",
          name: "q",
          defaultValue: d.q,
          placeholder: t("Filter by name, for example Deepavali"),
          onChange: (e) => setParams(e.target.value.trim() ? { q: e.target.value } : {}, {
            replace: !0,
            preventScrollReset: !0
          })
        })]
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
        "aria-label": t("Traditions"),
        className: "no-bar -mx-4 mt-4 overflow-x-auto px-4 sm:mx-0 sm:px-0",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
          className: "flex gap-2 sm:flex-wrap",
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
            to: "/festivals",
            "aria-current": category ? void 0 : "page",
            className: cn(chip, category ? "border-line hover:border-accent" : "border-accent bg-accent text-on-accent"),
            children: t("All")
          }) }), d.categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
            to: `/festivals/category/${c.slug}`,
            "aria-current": category === c.slug ? "page" : void 0,
            className: cn(chip, category === c.slug ? "border-accent bg-accent text-on-accent" : "border-line hover:border-accent"),
            children: t(c.name)
          }) }, c.slug))]
        })
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "mt-6 mb-4 text-muted",
        role: "status",
        children: t(d.items.length === 1 ? "1 occasion" : "{n} occasions", { n: d.items.length })
      }),
      d.items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
        title: t("No festival by that name"),
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rich, {
          text: t("Try another spelling, or <a>see all of them</a>."),
          link: (x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
            className: "link",
            to: "/festivals",
            children: x
          })
        })
      }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
        children: sorted.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FestivalCard, {
          f,
          eager: i < 4
        }, f.slug))
      })
    ]
  })] });
}
export {
  Festivals as default,
  loader,
  meta
};

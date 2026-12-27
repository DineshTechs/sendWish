import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  ChevronRight,
  Link,
  __toESM,
  cn,
  require_jsx_runtime,
  useSearchParams,
  useT
} from "./chunk-UGL56YRG.js";

// apps/web/dist/server/assets/bits-fyj8pB48.js
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
function Section({ title, lead, more, moreLabel, children, className, id }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
    className: cn("wrap py-10 sm:py-14", className),
    "aria-labelledby": id,
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2",
      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
        id,
        className: "text-[clamp(1.75rem,4vw,2.5rem)]",
        children: title
      }), lead && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "mt-1.5 max-w-[60ch] text-muted",
        children: lead
      })] }), more && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
        to: more,
        className: "link py-2 font-semibold",
        children: moreLabel
      })]
    }), children]
  });
}
function Crumbs({ items }) {
  let t = useT();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
    "aria-label": t("Breadcrumb"),
    className: "no-print",
    children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
      className: "flex flex-wrap items-center gap-1 text-[.95rem] text-muted",
      children: items.map(([name, to], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
        className: "flex items-center gap-1",
        children: [i > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
          className: "size-4 rtl:rotate-180",
          "aria-hidden": !0
        }), to ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
          to,
          className: "py-1 hover:text-accent hover:underline",
          children: name
        }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
          "aria-current": "page",
          className: "text-ink",
          children: name
        })]
      }, name))
    })
  });
}
function PageHead({ title, lead, crumbs, children }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
    className: "wrap pt-6 pb-6 sm:pt-9",
    children: [
      crumbs && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crumbs, { items: crumbs }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
        className: "mt-2 text-[clamp(2.1rem,6vw,3.5rem)]",
        children: title
      }),
      lead && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "mt-3 max-w-[62ch] text-lg text-muted",
        children: lead
      }),
      children
    ]
  });
}
function Pages({ page, pages }) {
  let t = useT(), [params] = useSearchParams();
  if (pages < 2) return null;
  let to = (n) => {
    let p = new URLSearchParams(params);
    return n === 1 ? p.delete("page") : p.set("page", String(n)), `?${p}`;
  }, near = [.../* @__PURE__ */ new Set([
    1,
    page - 1,
    page,
    page + 1,
    pages
  ])].filter((n) => n >= 1 && n <= pages), box = "grid min-h-11 min-w-11 place-items-center rounded-full px-3";
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
    "aria-label": t("Pages"),
    className: "no-print mt-10 flex flex-wrap items-center justify-center gap-1.5",
    children: [
      page > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
        rel: "prev",
        to: to(page - 1),
        className: cn(box, "border border-line hover:border-accent"),
        children: t("Previous")
      }),
      near.map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
        className: "flex items-center gap-1.5",
        children: [i > 0 && n - near[i - 1] > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
          "aria-hidden": !0,
          children: "\u2026"
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
          to: to(n),
          "aria-current": n === page ? "page" : void 0,
          "aria-label": t("Page {n}", { n }),
          className: cn(box, n === page ? "bg-accent text-on-accent" : "hover:bg-tint"),
          children: n
        })]
      }, n)),
      page < pages && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
        rel: "next",
        to: to(page + 1),
        className: cn(box, "border border-line hover:border-accent"),
        children: t("Next")
      })
    ]
  });
}
var Empty = ({ title, children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
  className: "rounded-card border border-dashed border-line bg-tint px-6 py-12 text-center",
  children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
    className: "text-2xl",
    children: title
  }), children && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    className: "mx-auto mt-2 max-w-[48ch] text-muted",
    children
  })]
});

export {
  Section,
  Crumbs,
  PageHead,
  Pages,
  Empty
};

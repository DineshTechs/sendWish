import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  WishCard
} from "./chunk-JW726N45.js";
import {
  Input,
  Select
} from "./chunk-WXZQNID4.js";
import {
  Empty,
  Pages
} from "./chunk-743HO3JB.js";
import {
  DateText,
  Dialog,
  DialogContent,
  Link,
  Rich,
  __toESM,
  api,
  require_jsx_runtime,
  require_react,
  useLocale,
  useRelative,
  useSearchParams,
  useSite,
  useT
} from "./chunk-IBUHTQPL.js";

// apps/web/dist/server/assets/wish-list-vORqAs2w.js
var import_react = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
function WishBrowser({ data, groups, categories, festivals, fixed }) {
  let [params, setParams] = useSearchParams(), { lang } = useLocale(), t = useT(), site = useSite(), [related, setRelated] = (0, import_react.useState)(null), chosen = params.get("category")?.split(",") ?? [], set = (k, v) => {
    let p = new URLSearchParams(params);
    v ? p.set(k, v) : p.delete(k), p.delete("page"), setParams(p, {
      replace: !0,
      preventScrollReset: !0
    });
  }, pick = (kind, label) => {
    let group = categories.filter((c) => c.kind === kind), value = group.find((c) => chosen.includes(c.slug))?.slug ?? "";
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
      "aria-label": label,
      value,
      onChange: (e) => set("category", [...chosen.filter((c) => c && !group.some((g) => g.slug === c)), e.target.value].filter(Boolean).join(",")),
      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
        value: "",
        children: label
      }), group.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
        value: c.slug,
        children: t(c.name)
      }, c.slug))]
    });
  }, showRelated = (w) => {
    setRelated({
      of: w,
      items: null
    }), api(`/wishes/${w.id}/related`, { query: { lang } }).then((r) => setRelated({
      of: w,
      items: r.items
    }), () => setRelated({
      of: w,
      items: []
    }));
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "wrap",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "no-print grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-[1.5fr_repeat(5,1fr)]",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
            type: "search",
            "aria-label": t("Search messages"),
            placeholder: t("Search messages"),
            defaultValue: params.get("q") ?? "",
            onChange: (e) => set("q", e.target.value.trim()),
            className: "col-span-2 md:col-span-1"
          }),
          !fixed && festivals && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
            "aria-label": t("Occasion"),
            value: params.get("festival") ?? "",
            onChange: (e) => set("festival", e.target.value),
            children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
              value: "",
              children: t("All occasions")
            }), festivals.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
              value: f.slug,
              children: f.name
            }, f.slug))]
          }),
          pick("TONE", t("Any tone")),
          pick("RELATIONSHIP", t("For anyone")),
          pick("TYPE", t("Any length or use")),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
            "aria-label": t("Language of the message"),
            value: params.get("in") ?? "",
            onChange: (e) => set("in", e.target.value),
            children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
              value: "",
              children: t("All languages")
            }), site.languages.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
              value: l.code,
              children: l.nativeName
            }, l.code))]
          }),
          fixed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sort, {
            value: params.get("sort") ?? "",
            onChange: (v) => set("sort", v)
          })
        ]
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "mt-6 mb-4 flex min-h-12 items-center justify-between gap-4",
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          role: "status",
          className: "text-muted",
          children: t(data.total === 1 ? "1 message" : "{n} messages", { n: data.total })
        }), !fixed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
          className: "no-print w-44",
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sort, {
            byDate: !params.get("festival"),
            value: params.get("sort") ?? "",
            onChange: (v) => set("sort", v)
          })
        })]
      }),
      groups ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "space-y-12",
        children: groups.items.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Group, {
          g,
          onRelated: showRelated
        }, g.festival.slug))
      }) : data.items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
        title: t("No message fits all of that"),
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rich, {
          text: t("Remove a filter, or <a>write your own</a>."),
          link: (x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
            className: "link",
            to: "/create",
            children: x
          })
        })
      }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
        children: data.items.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WishCard, {
          w,
          festival: !fixed,
          onRelated: showRelated
        }, w.id))
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pages, {
        page: (groups ?? data).page,
        pages: (groups ?? data).pages
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
        open: related !== null,
        onOpenChange: (o) => !o && setRelated(null),
        children: related && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
          title: t("Similar messages"),
          description: related.of.festival.name,
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
            className: "space-y-3",
            "aria-busy": related.items === null,
            children: related.items === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("Loading") }) : related.items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              className: "text-muted",
              children: t("There is nothing similar yet.")
            }) : related.items.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WishCard, {
              w,
              festival: !1
            }, w.id))
          })
        })
      })
    ]
  });
}
function Group({ g, onRelated }) {
  let t = useT(), relative = useRelative(), { festival: f } = g;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1",
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
      className: "text-2xl font-bold",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
        to: f.wishesPath,
        className: "hover:text-accent",
        children: f.name
      })
    }), f.next && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
      className: "text-muted",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateText, {
          date: f.next.date,
          end: f.next.endDate
        }),
        " \xB7 ",
        relative(f.next.daysAway)
      ]
    })] }), g.total > g.wishes.length && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
      className: "link inline-flex min-h-11 items-center",
      to: f.wishesPath,
      children: [t("See all {n}", { n: g.total }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
        className: "sr-only",
        children: [": ", f.name]
      })]
    })]
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
    children: g.wishes.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WishCard, {
      w,
      festival: !1,
      onRelated
    }, w.id))
  })] });
}
var Sort = ({ value, onChange, byDate }) => {
  let t = useT();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
    "aria-label": t("Sort by"),
    value,
    onChange: (e) => onChange(e.target.value),
    children: [
      byDate && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
        value: "",
        children: t("By date")
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
        value: byDate ? "popular" : "",
        children: t("Most popular")
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
        value: "shared",
        children: t("Most shared")
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
        value: "newest",
        children: t("Newest")
      })
    ]
  });
}, wishQuery = (request) => {
  let q = new URL(request.url).searchParams;
  return {
    q: q.get("q"),
    category: q.get("category"),
    wishLang: q.get("in"),
    sort: q.get("sort"),
    page: q.get("page")
  };
};

export {
  WishBrowser,
  wishQuery
};

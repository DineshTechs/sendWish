import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  addDays,
  monthRange,
  weekdayOf
} from "./chunk-RQ33UXBP.js";
import {
  getPalette
} from "./chunk-TSNBZFDV.js";
import {
  Link,
  __toESM,
  cn,
  formatDate,
  require_jsx_runtime,
  useLocale,
  useT
} from "./chunk-4XMZKSJO.js";

// apps/web/dist/server/assets/month-grid-CKhViQdB.js
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1), WEEK = [
  "2024-01-07",
  "2024-01-08",
  "2024-01-09",
  "2024-01-10",
  "2024-01-11",
  "2024-01-12",
  "2024-01-13"
];
function MonthGrid({ year, month, today, items }) {
  let { lang } = useLocale(), t = useT(), [first, last] = monthRange(year, month), start = addDays(first, -weekdayOf(first)), weeks = Array.from({ length: Math.ceil((weekdayOf(first) + Number(last.slice(8))) / 7) }, (_, w) => Array.from({ length: 7 }, (_2, d) => addDays(start, w * 7 + d))), on = (day) => items.filter((i) => i.date <= day && i.endDate >= day), days = weeks.flat().filter((d) => d >= first && d <= last && items.some((i) => i.date === d || d === first && i.date < first && i.endDate >= first)), Event = ({ i, day }) => {
    let p = getPalette(i.palette);
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
      to: `/festivals/${i.slug}`,
      className: "block truncate rounded-md border-s-4 bg-tint px-2 py-1 text-[.9rem] leading-snug hover:text-accent hover:underline",
      style: { borderColor: p.a },
      title: i.name,
      children: [i.name, i.date !== day && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
        className: "sr-only",
        children: ` (${t("continues")})`
      })]
    });
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
    className: "hidden w-full table-fixed border-collapse overflow-hidden rounded-card bg-surface md:table print:table",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
        className: "sr-only",
        children: t("Festivals in {month}", { month: formatDate(first, "month", lang) })
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: WEEK.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
        scope: "col",
        className: "border border-line px-2 py-2 text-start font-semibold text-muted",
        suppressHydrationWarning: !0,
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
          className: "lg:hidden",
          children: formatDate(d, "day", lang)
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
          className: "hidden lg:inline",
          children: formatDate(d, "weekday", lang)
        })]
      }, d)) }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: weeks.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: w.map((d) => {
        let inside = d >= first && d <= last;
        return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
          className: cn("h-28 border border-line p-1.5 align-top", !inside && "bg-tint/60"),
          children: inside && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("time", {
            dateTime: d,
            className: cn("mb-1 grid size-8 place-items-center rounded-full", d === today && "bg-accent font-semibold text-on-accent"),
            children: [Number(d.slice(8)), d === today && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
              className: "sr-only",
              children: ` ${t("common.today")}`
            })]
          }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "space-y-1",
            children: [on(d).slice(0, 3).map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Event, {
              i,
              day: d
            }, i.slug)), on(d).length > 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              className: "px-2 text-[.88rem] text-muted",
              children: t("{n} more", { n: on(d).length - 3 })
            })]
          })] })
        }, d);
      }) }, w[0])) })
    ]
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
    className: "divide-y divide-line rounded-card border border-line bg-surface md:hidden print:hidden",
    children: [days.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
      className: "p-5 text-muted",
      children: t("No listed festival in this month.")
    }), days.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
      className: cn("flex gap-4 p-3", d === today && "bg-tint"),
      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("time", {
        dateTime: d,
        className: "w-14 shrink-0 text-center",
        suppressHydrationWarning: !0,
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
          className: "font-display text-2xl",
          children: Number(d.slice(8))
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
          className: "block text-[.85rem] text-muted",
          children: formatDate(d, "day", lang)
        })]
      }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "min-w-0 flex-1 space-y-1 py-1",
        children: items.filter((i) => i.date === d || d === first && i.date < first && i.endDate >= first).map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Event, {
          i,
          day: d
        }, i.slug))
      })]
    }, d))]
  })] });
}

export {
  MonthGrid
};

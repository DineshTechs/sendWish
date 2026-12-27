import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  MonthGrid
} from "./chunk-IGF3OEKK.js";
import {
  COUNTRIES,
  STATES,
  countryName,
  stateName
} from "./chunk-Y5HPFDZY.js";
import {
  monthRange
} from "./chunk-RQ33UXBP.js";
import {
  Confidence,
  Picture
} from "./chunk-5CBENMN6.js";
import "./chunk-TSNBZFDV.js";
import {
  Field,
  Input,
  Select
} from "./chunk-XRQHABQN.js";
import {
  Empty,
  PageHead
} from "./chunk-WOIAMWN7.js";
import {
  Button,
  ChevronLeft,
  ChevronRight,
  DateText,
  Dialog,
  DialogContent,
  DialogTrigger,
  Download,
  Link,
  MONTHS,
  MapPin,
  Printer,
  Share2,
  __toESM,
  cn,
  copyText,
  crumbsLd,
  formatDate,
  getPrefs,
  load,
  regionName,
  require_jsx_runtime,
  require_react,
  setPrefs,
  toast,
  useAddress,
  useLoaderData,
  useLocale,
  useRelative,
  useRevalidator,
  useSearchParams,
  useT,
  withQuery
} from "./chunk-4XMZKSJO.js";

// apps/web/dist/server/assets/calendar-DmXgGhes.js
var import_react = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
function PlaceDialog({ prefs }) {
  let t = useT(), revalidator = useRevalidator(), { lang } = useLocale(), [open, setOpen] = (0, import_react.useState)(!1), [value, setValue] = (0, import_react.useState)(prefs), [zones, setZones] = (0, import_react.useState)([prefs.tz]);
  return (0, import_react.useEffect)(() => {
    if (!open) return;
    let now = getPrefs(), device = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setValue({
      country: now.country,
      state: now.state,
      tz: now.chosen ? now.tz : device || now.tz
    }), setZones([...new Set([
      device,
      now.tz,
      ...Intl.supportedValuesOf?.("timeZone") ?? []
    ].filter(Boolean))]);
  }, [open]), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
    open,
    onOpenChange: setOpen,
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
      asChild: !0,
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
        id: "place",
        variant: "outline",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {}),
          prefs.state && prefs.country === "IN" ? `${t(stateName(prefs.state))}, ` : "",
          regionName(prefs.country, lang, countryName(prefs.country))
        ]
      })
    }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
      title: t("Your place"),
      description: t("Some festivals fall on different days in different places."),
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
        className: "space-y-4",
        onSubmit: (e) => {
          e.preventDefault(), setPrefs(value), setOpen(!1), revalidator.revalidate();
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
            label: t("Country"),
            children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
              ...p,
              value: value.country,
              onChange: (e) => setValue({
                ...value,
                country: e.target.value,
                state: ""
              }),
              children: COUNTRIES.map(([c, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
                value: c,
                children: regionName(c, lang, n)
              }, c))
            })
          }),
          value.country === "IN" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
            label: t("State or union territory"),
            children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
              ...p,
              value: value.state,
              onChange: (e) => setValue({
                ...value,
                state: e.target.value
              }),
              children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
                value: "",
                children: t("All of India")
              }), STATES.map(([c, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
                value: c,
                children: t(n)
              }, c))]
            })
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
            label: t("Time zone"),
            hint: t("Decides when \u201Ctoday\u201D begins."),
            children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
              ...p,
              value: value.tz,
              onChange: (e) => setValue({
                ...value,
                tz: e.target.value
              }),
              children: zones.map((z) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
                value: z,
                children: z.replaceAll("_", " ")
              }, z))
            })
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            type: "submit",
            size: "lg",
            className: "w-full",
            children: t("Save my place")
          })
        ]
      })
    })]
  });
}
var VIEWS = [
  ["month", "Month"],
  ["year", "Year"],
  ["upcoming", "Upcoming"],
  ["today", "Today"],
  ["tomorrow", "Tomorrow"],
  ["week", "This week"]
];
async function loader(args) {
  let q = new URL(args.request.url).searchParams, { year: yearName, month: monthName } = args.params;
  if (yearName) {
    let y = Number(yearName);
    if (!/^\d{4}$/.test(yearName) || y < 1950 || y > 2100 || monthName && !MONTHS.includes(monthName)) throw new Response("Page not found", { status: 404 });
    q.set("year", yearName), q.set("month", monthName ? String(MONTHS.indexOf(monthName) + 1) : ""), q.set("view", monthName ? "month" : "year");
  }
  let view = VIEWS.find(([v]) => v === q.get("view"))?.[0] ?? "month", number = (k, min, max) => {
    let n = Number(q.get(k));
    return Number.isInteger(n) && n >= min && n <= max ? n : void 0;
  }, filters = {
    category: q.get("category") ?? "",
    q: q.get("q") ?? "",
    everywhere: q.get("everywhere") === "1" ? 1 : void 0
  }, { today } = await load(args, "/calendar", { range: "today" }), year = number("year", 1950, 2100) ?? Number(today.slice(0, 4)), month = number("month", 1, 12) ?? Number(today.slice(5, 7)), range = view === "month" ? {
    year,
    month
  } : view === "year" ? { year } : view === "upcoming" ? {
    from: today,
    to: `${Number(today.slice(0, 4)) + 1}${today.slice(4)}`.replace("-02-29", "-02-28")
  } : { range: view }, [c, categories] = await Promise.all([load(args, "/calendar", {
    ...range,
    ...filters
  }), load(args, "/festival-categories")]);
  return {
    ...c,
    own: !!yearName,
    today,
    view,
    year,
    month,
    filters,
    range,
    categories: categories.items.filter((x) => x.count > 0 && x.slug !== "personal"),
    prefs: getPrefs(args.request)
  };
}
var addressOf = (year, month) => `/festival-calendar/${year}${month ? `/${MONTHS[Number(month) - 1]}` : ""}`, titleOf = (d, t, lang) => d.view === "month" ? t("Festivals in {month}", { month: formatDate(monthRange(d.year, d.month)[0], "month", lang) }) : t("Festival calendar {year}", { year: d.year }), generalMeta = ({ data, address, url, t }) => ({
  title: t("Festival calendar {year}", { year: data.year }),
  description: t("Festivals and holidays in {year} with dates for your country and state. Search, filter by tradition, print, or add them to your own calendar.", { year: data.year }),
  canonical: "/festival-calendar",
  noindex: url.search !== "",
  jsonLd: [crumbsLd([[t("nav.home"), "/"], [t("Festival calendar"), "/festival-calendar"]], address)]
}), meta = (input) => {
  let { data: d, address, url, t, lang, site } = input;
  if (!d.own) return generalMeta(input);
  let month = d.view === "month" ? d.month : void 0, path = addressOf(d.year, month), title = titleOf(d, t, lang), now = Number(d.today.slice(0, 4)), items = [...new Map(d.items.map((i) => [i.festival.slug, i])).values()], list = [...items].sort((a, b) => Number(b.festival.isMajor) - Number(a.festival.isMajor)).slice(0, 5).sort((a, b) => a.date.localeCompare(b.date)).map((i) => `${i.festival.name} (${formatDate(i.date, "medium", lang)})`).join(", ");
  return {
    title,
    description: `${title}${list ? `: ${list}` : ""}. ${t("Festivals and holidays in {year} with dates for your country and state. Search, filter by tradition, print, or add them to your own calendar.", { year: d.year })}`,
    canonical: path,
    image: `/og/calendar/${d.year}${month ? `/${month}` : ""}.jpg${lang === "en" ? "" : `?lang=${lang}`}`,
    noindex: url.search !== "" || d.year < now - 1 || d.year > now + 3 || items.length === 0,
    jsonLd: [crumbsLd([
      [t("nav.home"), "/"],
      [t("Festival calendar"), "/festival-calendar"],
      ...month ? [[String(d.year), addressOf(d.year)]] : [],
      [title, path]
    ], address), {
      "@type": "ItemList",
      name: title,
      url: site.url && address(path),
      itemListElement: items.slice(0, 100).map((i, n) => ({
        "@type": "ListItem",
        position: n + 1,
        name: `${i.festival.name}, ${formatDate(i.date, "long", lang)}`,
        url: address(`/festivals/${i.festival.slug}`)
      }))
    }]
  };
}, step = (year, month, by) => {
  let n = year * 12 + month - 1 + by;
  return {
    year: String(Math.floor(n / 12)),
    month: String(n % 12 + 1)
  };
};
function List({ items, today }) {
  let { lang } = useLocale(), relative = useRelative(), t = useT(), months = [...Map.groupBy(items, (i) => i.date.slice(0, 7))];
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    className: "space-y-9",
    children: months.map(([m, list]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
      "aria-label": formatDate(`${m}-01`, "month", lang),
      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
        className: "text-2xl",
        suppressHydrationWarning: !0,
        children: formatDate(`${m}-01`, "month", lang)
      }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
        className: "mt-2 divide-y divide-line border-y border-line",
        children: list.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
          className: cn("flex flex-wrap items-center gap-x-4 gap-y-2 py-3", i.date === today && "bg-tint"),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Picture, {
              f: i.festival,
              className: "h-13 w-17 rounded-lg print:hidden"
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "min-w-44 flex-1",
              children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
                to: `/festivals/${i.festival.slug}`,
                className: "text-lg font-semibold hover:text-accent hover:underline",
                children: i.festival.name
              }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "text-muted",
                children: t(i.festival.category.name)
              })]
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
              className: "flex items-center gap-2",
              children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateText, {
                date: i.date,
                end: i.endDate,
                style: "medium"
              }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confidence, { date: i })]
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              className: "min-w-24 text-end text-muted print:hidden",
              children: i.daysAway >= 0 ? relative(i.daysAway) : ""
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
              asChild: !0,
              size: "sm",
              variant: "outline",
              className: "no-print",
              children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
                to: `/create?festival=${i.festival.slug}`,
                children: t("common.createWish")
              })
            })
          ]
        }, i.festival.slug + i.date))
      })]
    }, m))
  });
}
function Calendar() {
  let t = useT(), d = useLoaderData(), { lang } = useLocale(), address = useAddress(), [params, setParams] = useSearchParams(), set = (changes) => {
    let p = new URLSearchParams(params);
    for (let [k, v] of Object.entries(changes)) v ? p.set(k, v) : p.delete(k);
    return p;
  }, go = (changes) => setParams(set(changes), {
    preventScrollReset: !0,
    replace: !0
  }), to = (view, year, month) => {
    let p = set({
      view: view === "month" || view === "year" ? "" : view,
      year: "",
      month: ""
    });
    return `${!year || view !== "month" && view !== "year" ? "/festival-calendar" : addressOf(year, view === "month" ? month : void 0)}${p.size ? `?${p}` : ""}`;
  }, moves = d.view === "month" || d.view === "year", [prev, next] = d.view === "month" ? [step(d.year, d.month, -1), step(d.year, d.month, 1)] : [{ year: String(d.year - 1) }, { year: String(d.year + 1) }], place = d.prefs.state && d.prefs.country === "IN" ? t(stateName(d.prefs.state)) : regionName(d.prefs.country, lang, countryName(d.prefs.country)), heading = d.view === "month" ? formatDate(monthRange(d.year, d.month)[0], "month", lang) : d.view === "year" ? String(d.year) : t(VIEWS.find(([v]) => v === d.view)[1]), ics = withQuery("/api/v1/calendar.ics", {
    ...d.range,
    ...d.filters,
    country: d.prefs.country,
    state: d.prefs.state,
    tz: d.prefs.tz
  }), share = async () => {
    let url = address(to(d.view, d.year, d.month));
    if (navigator.share) return void navigator.share({
      title: `${t("Festival calendar")}, ${heading}`,
      url
    }).catch(() => {
    });
    await copyText(url) && toast.success(t("Link copied"));
  }, Filters = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "no-print grid gap-3 sm:grid-cols-[1.4fr_1fr_auto]",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
        type: "search",
        "aria-label": t("Search the calendar"),
        placeholder: t("Search the calendar"),
        defaultValue: d.filters.q,
        onChange: (e) => go({ q: e.target.value.trim() })
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
        "aria-label": t("Tradition"),
        value: d.filters.category,
        onChange: (e) => go({ category: e.target.value }),
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
          value: "",
          children: t("All traditions")
        }), d.categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
          value: c.slug,
          children: t(c.name)
        }, c.slug))]
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
        className: "flex min-h-12 items-center gap-2.5 px-1",
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
          type: "checkbox",
          className: "size-5 accent-(--accent)",
          checked: !!d.filters.everywhere,
          onChange: (e) => go({ everywhere: e.target.checked ? "1" : "" })
        }), t("Whole world")]
      })
    ]
  });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
    title: d.own ? titleOf(d, t, lang) : t("Festival calendar"),
    crumbs: d.own ? [
      [t("nav.home"), "/"],
      [t("Festival calendar"), "/festival-calendar"],
      [heading]
    ] : [[t("nav.home"), "/"], [t("Festival calendar")]],
    lead: d.filters.everywhere ? t("Festivals around the world, dated for {place}.", { place }) : t("Festivals observed in {place}.", { place })
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "wrap space-y-5",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "no-print flex flex-wrap items-center gap-2",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
            "aria-label": t("View"),
            className: "no-bar -mx-4 flex max-w-[100vw] gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0",
            children: VIEWS.map(([v, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
              preventScrollReset: !0,
              to: to(v, d.year, d.month),
              "aria-current": v === d.view ? "page" : void 0,
              className: cn("rounded-full px-4 py-2 whitespace-nowrap", v === d.view ? "bg-accent text-on-accent" : "bg-tint hover:text-accent"),
              children: t(label)
            }, v))
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "flex-1" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceDialog, { prefs: d.prefs })
        ]
      }),
      Filters,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex flex-wrap items-center gap-2",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
            className: "me-auto text-3xl",
            "aria-live": "polite",
            suppressHydrationWarning: !0,
            children: heading
          }),
          moves && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "no-print flex items-center gap-1",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                asChild: !0,
                variant: "outline",
                size: "icon",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
                  preventScrollReset: !0,
                  to: to(d.view, prev.year, "month" in prev ? prev.month : void 0),
                  "aria-label": t("Previous"),
                  children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "rtl:rotate-180" })
                })
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                asChild: !0,
                variant: "outline",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
                  preventScrollReset: !0,
                  to: to(d.view, d.today.slice(0, 4), Number(d.today.slice(5, 7))),
                  children: t("Now")
                })
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                asChild: !0,
                variant: "outline",
                size: "icon",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
                  preventScrollReset: !0,
                  to: to(d.view, next.year, "month" in next ? next.month : void 0),
                  "aria-label": t("common.next"),
                  children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "rtl:rotate-180" })
                })
              })
            ]
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "no-print flex gap-1",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                asChild: !0,
                variant: "ghost",
                size: "icon",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
                  href: ics,
                  download: !0,
                  "aria-label": t("Download as a calendar file"),
                  children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {})
                })
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "ghost",
                size: "icon",
                onClick: () => window.print(),
                "aria-label": t("Print"),
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, {})
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "ghost",
                size: "icon",
                onClick: share,
                "aria-label": t("Share"),
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, {})
              })
            ]
          })
        ]
      }),
      d.view === "month" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonthGrid, {
        year: d.year,
        month: d.month,
        today: d.today,
        items: d.items.map((i) => ({
          date: i.date,
          endDate: i.endDate,
          slug: i.festival.slug,
          name: i.festival.name,
          palette: i.festival.palette
        }))
      }), d.items.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "hidden pt-6 md:block print:hidden",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
          items: d.items,
          today: d.today
        })
      })] }) : d.items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
        title: t("Nothing listed here"),
        children: t("Try another tradition, or tick \u201CWhole world\u201D.")
      }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
        items: d.items,
        today: d.today
      }),
      moves && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
        "aria-label": t("Month"),
        className: "no-print flex flex-wrap gap-2",
        children: MONTHS.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
          to: addressOf(d.year, i + 1),
          "aria-current": d.view === "month" && d.month === i + 1 ? "page" : void 0,
          className: "rounded-full border border-line px-4 py-1.5 hover:border-accent hover:text-accent aria-[current]:border-accent aria-[current]:text-accent",
          suppressHydrationWarning: !0,
          children: formatDate(monthRange(d.year, i + 1)[0], "month", lang)
        }, m))
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
        className: "text-muted",
        children: [
          t("Dates marked \u201Ccalculated\u201D follow the positions of the Sun and the Moon. \u201CExpected\u201D dates depend on the sighting of the moon."),
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
            className: "link",
            to: "/articles/why-festival-dates-change",
            children: t("Why dates move")
          })
        ]
      })
    ]
  })] });
}
export {
  Calendar as default,
  loader,
  meta
};

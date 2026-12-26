import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  Countdown
} from "./chunk-KMA774IV.js";
import {
  countryName,
  stateName
} from "./chunk-Y5HPFDZY.js";
import {
  addDays
} from "./chunk-RQ33UXBP.js";
import {
  Confidence,
  Pictures,
  pictureUrl
} from "./chunk-MBIA26QK.js";
import {
  WishCard
} from "./chunk-ZTSUPZ3J.js";
import {
  TemplateGrid
} from "./chunk-4NH3NN2V.js";
import "./chunk-3TY6437Q.js";
import {
  getPalette
} from "./chunk-TSNBZFDV.js";
import {
  Crumbs,
  Section
} from "./chunk-HKXWLOGA.js";
import {
  BellRing,
  Button,
  CalendarPlus,
  DateText,
  Download,
  Link,
  Rich,
  __toESM,
  crumbsLd,
  formatDate,
  getPrefs,
  load,
  regionName,
  require_jsx_runtime,
  useAddress,
  useLoaderData,
  useLocale,
  useRelative,
  useT,
  withQuery
} from "./chunk-UQYGPTOV.js";

// apps/web/dist/server/assets/festival-qkKx8syn.js
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1), compact = (d) => d.replaceAll("-", "");
function googleCalendarUrl(e) {
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: `${compact(e.start)}/${compact(addDays(e.end ?? e.start, 1))}`,
    details: `${e.description}
${e.url}`
  })}`;
}
async function loader(args) {
  let slug = args.params.slug, [f, wishes, templates] = await Promise.all([
    load(args, `/festivals/${slug}`),
    load(args, "/wishes", { festival: slug }),
    load(args, "/templates", { festival: slug })
  ]);
  return {
    f,
    wishes: wishes.items.slice(0, 6),
    templates: templates.items.slice(0, 4),
    prefs: getPrefs(args.request)
  };
}
var meta = ({ data: { f }, address, site, t, lang }) => {
  let when = f.next ? formatDate(f.next.date, "long", lang) : "";
  return {
    title: (lang === "en" ? f.seoTitle : null) ?? (f.next && f.kind !== "PERSONAL" ? t("{name} {year}: date, wishes and greeting cards", {
      name: f.name,
      year: f.next.date.slice(0, 4)
    }) : t("{name}: wishes and greeting cards", { name: f.name })),
    description: (lang === "en" ? f.seoDescription : null) ?? `${f.summary}${when ? ` ${f.name}: ${when}.` : ""}`,
    langs: f.langs,
    image: `/og/festival/${f.slug}.jpg${lang === "en" ? "" : `?lang=${lang}`}`,
    type: "article",
    jsonLd: [crumbsLd([
      [t("nav.home"), "/"],
      [t("nav.festivals"), "/festivals"],
      [f.name, `/festivals/${f.slug}`]
    ], address), {
      "@type": "Article",
      headline: f.name,
      description: f.summary,
      image: [site.url + pictureUrl(f.slug, lang), `${site.url}/og/festival/${f.slug}.jpg`],
      dateModified: f.updatedAt,
      mainEntityOfPage: address(`/festivals/${f.slug}`),
      publisher: {
        "@type": "Organization",
        name: site.siteName,
        logo: `${site.url}/icon-512.png`
      },
      citation: f.sources.map((s) => s.url)
    }]
  };
}, TITLES = {
  HISTORY: "History",
  ORIGIN: "Origin",
  WHY: "Why it is celebrated",
  SIGNIFICANCE: "Significance",
  TRADITIONS: "Traditions and customs",
  CELEBRATION: "How people celebrate",
  FOOD: "Food",
  SYMBOLS: "Symbols",
  REGIONAL: "Around the regions"
}, SYSTEMS = {
  GREGORIAN: "Gregorian calendar",
  HINDU_LUNAR: "Hindu lunar calendar",
  HINDU_SOLAR: "Hindu solar calendar",
  HIJRI: "Hijri (Islamic) calendar",
  CHINESE: "Chinese calendar",
  HEBREW: "Hebrew calendar",
  PERSIAN: "Persian calendar",
  CHRISTIAN: "Christian calendar",
  TIBETAN: "Tibetan calendar",
  NONE: ""
};
function Festival() {
  let { f, wishes, templates, prefs } = useLoaderData(), t = useT(), { lang } = useLocale(), relative = useRelative(), address = useAddress(), p = getPalette(f.palette), altNames = lang === "en" ? f.altNames.filter((n) => !n.startsWith(f.name)) : [], future = f.upcoming.filter((u) => u.daysAway >= 0), where = [prefs.state && prefs.country === "IN" ? t(stateName(prefs.state)) : "", regionName(prefs.country, lang, countryName(prefs.country))].filter(Boolean).join(", "), ics = (extra = {}) => withQuery(`/api/v1/festivals/${f.slug}.ics`, {
    country: prefs.country,
    state: prefs.state,
    tz: prefs.tz,
    ...extra
  });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
      className: "text-white",
      style: { background: `linear-gradient(120deg, ${p.bg[0]}, ${p.bg[1]} 70%, ${p.bg[1]})` },
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "wrap grid items-center gap-8 py-8 md:grid-cols-[1.25fr_1fr] md:py-12",
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "[&_nav_a]:text-white/85 [&_nav_a:hover]:text-white [&_nav_ol]:text-white/85 [&_nav_span]:text-white",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crumbs, { items: [
              [t("nav.home"), "/"],
              [t("nav.festivals"), "/festivals"],
              [f.name]
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
              className: "mt-3 text-[clamp(2.6rem,7vw,4.5rem)]",
              style: { color: p.glow },
              children: f.name
            }),
            altNames.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              className: "mt-1 opacity-85",
              children: t("Also called {names}", { names: altNames.join(", ") })
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              className: "mt-4 max-w-[52ch] text-xl",
              children: f.summary
            }),
            f.next && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "mt-6 flex flex-wrap items-end gap-x-9 gap-y-4",
              children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                className: "block opacity-85",
                children: relative(f.next.daysAway)
              }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateText, {
                date: f.next.date,
                end: f.next.endDate,
                style: "medium",
                className: "text-2xl font-semibold"
              })] }), f.next.daysAway > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Countdown, {
                date: f.next.date,
                tz: prefs.tz
              })]
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "mt-7 flex flex-wrap gap-3",
              children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                asChild: !0,
                size: "lg",
                className: "bg-white text-[#2a1033] hover:bg-white/90",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
                  to: `/create?festival=${f.slug}`,
                  children: f.kind === "PERSONAL" ? t("Make a card") : t("common.createWish")
                })
              }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                asChild: !0,
                size: "lg",
                variant: "outline",
                className: "border-white/50 bg-transparent text-white hover:border-white hover:text-white",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
                  to: f.wishesPath,
                  children: [
                    f.wishCount,
                    " ",
                    t("nav.wishes").toLowerCase()
                  ]
                })
              })]
            })
          ]
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
          src: f.image ?? pictureUrl(f.slug, lang),
          alt: `${f.greeting}: ${t("{name} pictures", { name: f.name })}`,
          width: 1200,
          height: 900,
          fetchPriority: "high",
          className: "aspect-[4/3] w-full rounded-3xl bg-black/10 object-cover"
        })]
      })
    }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "wrap grid gap-x-14 gap-y-10 py-10 lg:grid-cols-[1fr_21rem]",
      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "max-w-[68ch] text-[1.13rem]",
        children: [
          f.reviewStatus !== "REVIEWED" && f.sections.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mb-6 rounded-xl border border-line bg-tint px-4 py-3 text-base text-muted",
            children: t("An editor has not reviewed this page yet. The sources are listed below, so you can check them.")
          }),
          lang !== "en" && f.sections.some((s) => s.lang !== lang) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mb-6 text-base text-muted",
            children: t("The story below is available in English for now.")
          }),
          f.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "text-xl",
            children: f.description
          }),
          f.sections.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
            id: s.section.toLowerCase(),
            className: "mt-9",
            lang: s.lang === lang ? void 0 : s.lang,
            dir: s.lang === lang ? void 0 : "ltr",
            children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
              className: "text-3xl",
              children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                lang,
                children: t(TITLES[s.section])
              })
            }), s.body.split(/\n{2,}/).map((x, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              className: "mt-2.5",
              children: x
            }, i))]
          }, s.section)),
          f.sources.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
            className: "mt-10 border-t border-line pt-6",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
                className: "text-2xl",
                children: t("Sources")
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
                className: "mt-2 list-disc ps-5 text-base",
                children: f.sources.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
                  className: "py-0.5",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
                      className: "link",
                      href: s.url,
                      target: "_blank",
                      rel: "noopener",
                      children: s.title
                    }),
                    ", ",
                    s.publisher
                  ]
                }, s.url))
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-3 text-base text-muted",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rich, {
                  text: t("Seen a mistake? <a>Tell us</a>."),
                  link: (x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
                    to: "/contact",
                    className: "link",
                    children: x
                  })
                })
              })
            ]
          })
        ]
      }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
        className: "space-y-8 lg:sticky lg:top-24 lg:self-start",
        children: [
          future.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
            "aria-labelledby": "dates",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
                id: "dates",
                className: "text-2xl",
                children: t("When is {name}?", { name: f.name })
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className: "text-muted",
                children: [
                  where,
                  ". ",
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
                    to: "/festival-calendar#place",
                    className: "link",
                    children: t("Change")
                  })
                ]
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
                className: "mt-3 divide-y divide-line border-y border-line",
                children: future.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
                  className: "flex flex-wrap items-center justify-between gap-2 py-2.5",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateText, {
                      date: u.date,
                      end: u.endDate,
                      style: "medium",
                      className: "font-semibold"
                    }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confidence, { date: u }),
                    (u.note || u.source) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                      className: "w-full text-[.95rem] text-muted",
                      children: [
                        u.note,
                        " ",
                        u.source && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
                          t("Source"),
                          ": ",
                          u.sourceUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
                            className: "link",
                            href: u.sourceUrl,
                            target: "_blank",
                            rel: "noopener",
                            children: u.source
                          }) : u.source
                        ] })
                      ]
                    })
                  ]
                }, u.date))
              }),
              (f.dateMethod || SYSTEMS[f.calendarSystem]) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className: "mt-3 text-[.98rem] text-muted",
                children: [
                  t(SYSTEMS[f.calendarSystem] ?? ""),
                  ". ",
                  f.dateMethod
                ]
              }),
              f.calendarSystem === "HIJRI" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-2 text-[.98rem] text-muted",
                children: t("These are expected dates. The actual day depends on the sighting of the moon where you are.")
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "no-print mt-4 grid gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    asChild: !0,
                    variant: "outline",
                    children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
                      target: "_blank",
                      rel: "noopener",
                      href: googleCalendarUrl({
                        uid: f.slug,
                        title: f.name,
                        description: f.summary,
                        url: address(`/festivals/${f.slug}`),
                        start: future[0].date,
                        end: future[0].endDate
                      }),
                      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarPlus, {}), t("Add to Google Calendar")]
                    })
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    asChild: !0,
                    variant: "outline",
                    children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
                      href: ics({
                        remind: 1,
                        date: future[0].date
                      }),
                      download: !0,
                      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, {}), t("Remind me a day before")]
                    })
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                    asChild: !0,
                    variant: "outline",
                    children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
                      href: ics(),
                      download: !0,
                      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {}), t("All dates as a calendar file")]
                    })
                  })
                ]
              })
            ]
          }),
          f.regions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
            "aria-labelledby": "regions",
            children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
              id: "regions",
              className: "text-2xl",
              children: t("By region")
            }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
              className: "mt-2 space-y-2.5",
              children: f.regions.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: r.state && r.country === "IN" ? t(stateName(r.state)) : regionName(r.country, lang, countryName(r.country)) }),
                r.localName && `: ${r.localName}`,
                r.note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                  className: "block text-[.98rem] text-muted",
                  children: r.note
                })
              ] }, r.country + r.state))
            })]
          }),
          f.tradition && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [t("Tradition"), ":"] }),
            " ",
            t(f.category.name)
          ] })
        ]
      })]
    }),
    f.templateCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      id: "pictures",
      title: t("{name} pictures", { name: f.name }),
      className: "no-print",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pictures, {
        f,
        count: f.templateCount
      })
    }),
    templates.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      id: "cards",
      title: t("{name} cards", { name: f.name }),
      more: `/greeting-templates/${f.slug}`,
      moreLabel: t("common.seeAll"),
      className: "no-print",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TemplateGrid, { items: templates })
    }),
    wishes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      id: "wishes",
      title: t("{name} wishes", { name: f.name }),
      more: f.wishesPath,
      moreLabel: t("common.seeAll"),
      className: "no-print",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
        children: wishes.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WishCard, {
          w,
          festival: !1
        }, w.id))
      })
    })
  ] });
}
export {
  Festival as default,
  loader,
  meta
};

import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  Countdown
} from "./chunk-QIDD4ZUF.js";
import {
  MonthGrid
} from "./chunk-EXHAZSCY.js";
import "./chunk-RQ33UXBP.js";
import {
  FestivalCard,
  Picture
} from "./chunk-UYPPA2BC.js";
import {
  WishCard
} from "./chunk-JW726N45.js";
import {
  TemplateGrid
} from "./chunk-2WAIA6R5.js";
import {
  GreetingCard
} from "./chunk-CPNVH4WD.js";
import {
  getPalette
} from "./chunk-TSNBZFDV.js";
import {
  Section
} from "./chunk-743HO3JB.js";
import {
  Button,
  DateText,
  Link,
  SearchBox,
  Shuffle,
  __toESM,
  api,
  cn,
  getPrefs,
  load,
  require_jsx_runtime,
  require_react,
  useLoaderData,
  useLocale,
  useRelative,
  useSite,
  useT
} from "./chunk-IBUHTQPL.js";

// apps/web/dist/server/assets/home-CW7-55AC.js
var import_react = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1), loader = async (args) => ({
  ...await load(args, "/home"),
  tz: getPrefs(args.request).tz
}), meta = ({ site, address, t, lang }) => ({
  title: `${site.siteName}: ${t("festival wishes, greeting cards and calendar")}`,
  description: t("Make a festival greeting card with your name, send it on WhatsApp and let friends make it theirs. Plus festival dates, stories and wishes in 12 languages."),
  image: `/og/site.jpg${lang === "en" ? "" : `?lang=${lang}`}`,
  jsonLd: [{
    "@type": "WebSite",
    name: site.siteName,
    url: address("/")
  }, {
    "@type": "Organization",
    name: site.siteName,
    url: site.url,
    logo: `${site.url}/icon-512.png`,
    ...Object.values(site.social).some(Boolean) ? { sameAs: Object.values(site.social).filter(Boolean) } : {}
  }]
});
function Hero({ d }) {
  let t = useT(), { lang } = useLocale(), lead = d.todays[0] ?? d.upcoming[0], palette = getPalette(lead?.festival.palette ?? "marigold"), upcoming = [...d.todays, ...d.upcoming].slice(0, 3), [front, setFront] = (0, import_react.useState)(0), cards = upcoming.map((u, i) => ({
    slug: u.festival.slug,
    name: u.festival.name,
    title: u.festival.greeting,
    message: t("Thinking of you and everyone at home."),
    senderName: [
      t("Meera and family"),
      t("forward.name"),
      t("Arjun")
    ][i],
    lang,
    design: {
      scene: u.festival.scene,
      palette: u.festival.palette,
      layout: "spread",
      tone: "dark",
      font: "rozha",
      animation: "none",
      effect: "none",
      opening: "none",
      textColour: null,
      background: null,
      music: !1,
      sound: "box"
    }
  }));
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
    className: "relative overflow-hidden",
    style: { background: `linear-gradient(180deg, color-mix(in oklab, ${palette.a} 13%, var(--bg)), var(--bg) 88%)` },
    children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "wrap grid items-center gap-x-10 gap-y-12 pt-10 pb-16 lg:grid-cols-[1.12fr_.88fr] lg:pt-16 lg:pb-20",
      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
          className: "text-[clamp(2.75rem,7.4vw,5.4rem)] leading-[1.02]",
          children: t("home.title")
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          className: "mt-5 max-w-[46ch] text-xl text-muted",
          children: t("home.lead")
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchBox, { className: "mt-7 max-w-xl" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "mt-5 flex flex-wrap gap-3",
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            asChild: !0,
            size: "lg",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
              to: "/create",
              children: t("nav.create")
            })
          }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            asChild: !0,
            size: "lg",
            variant: "outline",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
              to: "/festivals",
              children: t("home.explore")
            })
          })]
        })
      ] }), cards.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "mx-auto w-full max-w-md",
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
          className: "relative mx-auto aspect-[4/5] w-[74%]",
          children: cards.map((c, i) => {
            let at = (i - front + cards.length) % cards.length;
            return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
              type: "button",
              onClick: () => setFront(at === 0 ? (front + 1) % cards.length : i),
              "aria-label": at === 0 ? t("Show the next card") : t("Show the {name} card", { name: c.name }),
              className: "absolute inset-0 origin-bottom overflow-hidden rounded-3xl shadow-lift transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)]",
              style: {
                zIndex: 3 - at,
                transform: [
                  "none",
                  "translateX(13%) rotate(7deg) scale(.95)",
                  "translateX(-13%) rotate(-7deg) scale(.93)"
                ][at]
              },
              children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GreetingCard, {
                card: c,
                fill: !0,
                className: "size-full"
              })
            }, c.slug);
          })
        }), lead && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-center",
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
            className: "text-lg",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
                to: `/festivals/${lead.festival.slug}`,
                className: "font-display text-2xl hover:text-accent",
                children: lead.festival.name
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateText, {
                date: lead.date,
                style: "medium",
                className: "text-muted"
              })
            ]
          }), lead.daysAway > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Countdown, {
            date: lead.date,
            tz: d.tz
          })]
        })]
      })]
    })
  });
}
function Garland({ d }) {
  let t = useT();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
    id: "upcoming",
    title: t("home.upcoming"),
    more: "/festival-calendar?view=upcoming",
    moreLabel: t("common.seeAll"),
    children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
      className: "no-bar -mx-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0",
      tabIndex: 0,
      role: "group",
      "aria-label": t("home.upcoming"),
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
        className: "relative flex w-max gap-5 pt-9 before:absolute before:inset-x-0 before:top-0 before:h-5 before:bg-[url(/garland.svg)] before:bg-[length:120px_20px] before:bg-repeat-x sm:w-auto sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-y-14",
        children: d.upcoming.map((u, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
          className: "relative w-72 origin-top before:absolute before:-top-6 before:left-1/2 before:h-6 before:w-px before:bg-gold sm:w-auto sm:nth-[n+3]:before:hidden lg:nth-[n+3]:before:block lg:nth-[n+5]:before:hidden",
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FestivalCard, {
            f: u.festival,
            date: u,
            eager: i < 2
          })
        }, `${u.festival.slug}${u.date}`))
      })
    })
  });
}
function Today({ d }) {
  let t = useT(), { lang } = useLocale(), [wish, setWish] = (0, import_react.useState)(d.daily), [busy, setBusy] = (0, import_react.useState)(!1), shuffle = async () => {
    setBusy(!0), await api("/wishes/random", { query: {
      exclude: wish?.id,
      lang,
      wishLang: wish?.lang ?? lang
    } }).then(setWish, () => {
    }), setBusy(!1);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
    id: "today",
    title: t("home.today"),
    lead: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateText, {
      date: d.today,
      style: "full"
    }),
    children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "grid gap-5 lg:grid-cols-[1.4fr_1fr]",
      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "grid gap-5 sm:grid-cols-2",
        children: [d.todays.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
          className: "rounded-card border border-line bg-tint p-6 text-lg sm:col-span-2",
          children: [
            t("home.nothingToday"),
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
              className: "link",
              to: `/festivals/${d.upcoming[0]?.festival.slug}`,
              children: d.upcoming[0]?.festival.name
            }),
            "."
          ]
        }), d.todays.slice(0, 4).map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FestivalCard, {
          f: x.festival,
          date: x
        }, x.festival.slug))]
      }), wish && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "mb-3 flex items-center justify-between",
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
          className: "text-2xl",
          children: t("Message of the day")
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
          size: "sm",
          variant: "outline",
          onClick: shuffle,
          disabled: busy,
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shuffle, {}), t("Another one")]
        })]
      }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        "aria-live": "polite",
        className: "[&>article]:h-auto",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WishCard, { w: wish }, wish.id)
      })] })]
    })
  });
}
function Popular({ d }) {
  let t = useT(), relative = useRelative();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
    id: "popular",
    title: t("home.popular"),
    more: "/wishes",
    moreLabel: t("common.seeAll"),
    children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
      className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
      children: d.popular.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
        className: "group relative overflow-hidden rounded-card text-white shadow-soft",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Picture, {
            f,
            className: "absolute inset-0 h-full"
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-linear-to-t from-black/80 via-black/50 to-black/5" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "relative flex min-h-64 flex-col justify-end p-5",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
                className: "text-2xl",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
                  to: f.wishesPath,
                  className: "after:absolute after:inset-0 after:content-['']",
                  children: f.name
                })
              }),
              f.wish && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1 line-clamp-3",
                children: f.wish
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className: "mt-2 text-[.95rem] opacity-90",
                children: [t(f.wishCount === 1 ? "1 message" : "{n} messages", { n: f.wishCount }), f.next && f.next.daysAway < 120 ? `, ${relative(f.next.daysAway).toLowerCase()}` : ""]
              })
            ]
          })
        ]
      }, f.slug))
    })
  });
}
var GROUPS = [
  [
    "latest",
    "Latest",
    "/wishes?sort=newest"
  ],
  [
    "shared",
    "Most shared",
    "/wishes?sort=shared"
  ],
  [
    "short",
    "Short",
    "/wishes?category=short"
  ],
  [
    "emotional",
    "Emotional",
    "/wishes?category=emotional"
  ],
  [
    "funny",
    "Funny",
    "/wishes?category=funny"
  ]
];
function Messages({ d }) {
  let t = useT(), [group, setGroup] = (0, import_react.useState)("latest");
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
    id: "messages",
    title: t("home.messages"),
    more: GROUPS.find((g) => g[0] === group)[2],
    moreLabel: t("common.seeAll"),
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
      className: "mb-5 flex flex-wrap gap-2",
      role: "group",
      "aria-label": t("Kind of message"),
      children: GROUPS.map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
        size: "sm",
        variant: k === group ? "primary" : "outline",
        "aria-pressed": k === group,
        onClick: () => setGroup(k),
        children: t(label)
      }, k))
    }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
      className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
      children: d.messages[group].map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WishCard, { w }, w.id))
    })]
  });
}
function Home() {
  let d = useLoaderData(), t = useT(), site = useSite(), blocks = {
    today: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Today, { d }),
    upcoming: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Garland, { d }),
    popular: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Popular, { d }),
    templates: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      id: "templates",
      title: t("home.templates"),
      more: "/greeting-templates",
      moreLabel: t("common.seeAll"),
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TemplateGrid, { items: d.templates })
    }),
    categories: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      id: "categories",
      title: t("home.categories"),
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
        className: "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4",
        children: d.categories.filter((c) => c.count > 0).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
          className: "relative flex items-center gap-3 rounded-card border border-line bg-surface p-3 transition-colors hover:border-accent",
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Picture, {
            f: c,
            className: "size-14 rounded-xl sm:size-16"
          }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "min-w-0",
            children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
              className: "font-sans leading-tight font-semibold",
              children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
                to: `/festivals/category/${c.slug}`,
                className: "after:absolute after:inset-0 after:content-['']",
                children: t(c.name)
              })
            }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              className: "text-[.92rem] text-muted",
              children: c.count
            })]
          })]
        }, c.slug))
      })
    }),
    calendar: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      id: "calendar",
      title: t("home.calendar"),
      more: "/festival-calendar",
      moreLabel: t("common.seeAll"),
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonthGrid, {
        year: Number(d.today.slice(0, 4)),
        month: Number(d.today.slice(5, 7)),
        today: d.today,
        items: d.month
      })
    }),
    knowledge: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
      id: "knowledge",
      title: t("home.knowledge"),
      more: "/about-festivals",
      moreLabel: t("common.seeAll"),
      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "grid gap-x-8 gap-y-8 md:grid-cols-3",
        children: d.stories.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
          className: "relative",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Picture, {
              f: s,
              className: "aspect-[16/9] rounded-card"
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
              className: "mt-3 text-2xl",
              children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
                to: `/festivals/${s.slug}`,
                className: "after:absolute after:inset-0 after:content-[''] hover:text-accent",
                children: t("What {name} stands for", { name: s.name })
              })
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              className: "mt-1 line-clamp-4 text-muted",
              children: s.text
            })
          ]
        }, s.slug))
      }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
        className: "mt-9 grid gap-x-8 border-t border-line md:grid-cols-3",
        children: d.articles.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
          className: "relative border-b border-line py-5 md:border-0",
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
            className: "text-xl",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
              to: `/articles/${a.slug}`,
              className: "after:absolute after:inset-0 after:content-[''] hover:text-accent",
              children: a.title
            })
          }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mt-1 text-muted",
            children: a.summary
          })]
        }, a.slug))
      })]
    }),
    messages: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Messages, { d })
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hero, { d }),
    site.home.filter((s) => s.visible).map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
      className: cn(i % 2 === 1 && "bg-tint"),
      children: blocks[s.id]?.()
    }, s.id)),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      title: t("Recently added"),
      className: "pt-12",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-4",
        children: d.recent.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FestivalCard, { f }, f.slug))
      })
    })
  ] });
}
export {
  Home as default,
  loader,
  meta
};

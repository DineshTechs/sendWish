import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  Picture
} from "./chunk-UYPPA2BC.js";
import {
  PageHead,
  Section
} from "./chunk-743HO3JB.js";
import {
  Link,
  __toESM,
  crumbsLd,
  load,
  require_jsx_runtime,
  useLoaderData,
  useT
} from "./chunk-IBUHTQPL.js";

// apps/web/dist/server/assets/about-festivals-jrdAUA5e.js
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
async function loader(args) {
  let [c, a] = await Promise.all([load(args, "/festival-categories"), load(args, "/articles")]);
  return {
    categories: c.items.filter((x) => x.count > 0),
    articles: a.items
  };
}
var meta = ({ address, t }) => ({
  title: t("About festivals: calendars, traditions and sources"),
  description: t("How festival dates are worked out, how our pages are sourced and where to start reading about each tradition."),
  jsonLd: [crumbsLd([[t("nav.home"), "/"], [t("nav.about"), "/about-festivals"]], address)]
}), CALENDARS = [
  ["Gregorian", "Fixed days such as Christmas and Independence Day, and weekday rules such as the second Sunday of May."],
  ["Hindu lunar", "Months follow the Moon. A festival belongs to a lunar day, or tithi, and to a moment such as sunrise, dusk or midnight."],
  ["Hindu solar", "Pongal, Vishu and Makar Sankranti follow the Sun as it enters a new sign."],
  ["Hijri", "Twelve lunar months without leap months, so Eid moves about eleven days earlier each year. The sighting of the moon decides."],
  ["Chinese, Hebrew and Persian", "Calendars that combine the Moon and the Sun, or follow the spring equinox."]
];
function AboutFestivals() {
  let t = useT(), d = useLoaderData();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
      title: t("nav.about"),
      lead: t("Every festival answers the same questions in its own way: when, why, and with whom."),
      crumbs: [[t("nav.home"), "/"], [t("nav.about")]]
    }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      title: t("Choose a tradition"),
      className: "pt-4",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
        className: "grid gap-x-8 gap-y-5 md:grid-cols-2",
        children: d.categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
          className: "relative flex gap-4",
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Picture, {
            f: c,
            className: "h-24 w-32 shrink-0 rounded-xl"
          }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
            className: "text-xl",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
              className: "after:absolute after:inset-0 after:content-[''] hover:text-accent",
              to: `/festivals/category/${c.slug}`,
              children: t(c.name)
            })
          }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "text-muted",
            children: t(c.description)
          })] })]
        }, c.slug))
      })
    }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
      className: "bg-tint",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
        title: t("Which calendar does it follow?"),
        lead: t("We work out moving dates from the positions of the Sun and the Moon, and label them. Editors can correct a date for a country or a state."),
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
          className: "grid gap-x-10 gap-y-5 md:grid-cols-2",
          children: CALENDARS.map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
            className: "font-display text-xl",
            children: t(k)
          }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
            className: "text-muted",
            children: t(v)
          })] }, k))
        })
      })
    }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      title: t("Keep reading"),
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
        className: "grid gap-8 md:grid-cols-3",
        children: d.articles.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
          className: "text-xl",
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
            to: `/articles/${a.slug}`,
            className: "hover:text-accent",
            children: a.title
          })
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          className: "mt-1 text-muted",
          children: a.summary
        })] }, a.slug))
      })
    })
  ] });
}
export {
  AboutFestivals as default,
  loader,
  meta
};

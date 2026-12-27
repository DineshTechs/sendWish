import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  WishCard
} from "./chunk-JW726N45.js";
import {
  TemplateGrid
} from "./chunk-2WAIA6R5.js";
import "./chunk-CPNVH4WD.js";
import "./chunk-TSNBZFDV.js";
import {
  Empty,
  PageHead,
  Section
} from "./chunk-743HO3JB.js";
import {
  Link,
  MINE,
  RECENT,
  Rich,
  __toESM,
  api,
  require_jsx_runtime,
  require_react,
  tile,
  useAccount,
  useLocale,
  useStored,
  useT
} from "./chunk-IBUHTQPL.js";

// apps/web/dist/server/assets/saved-CUtGKdrq.js
var import_react = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1), meta = () => ({
  title: "Saved",
  noindex: !0
});
function Saved() {
  let t = useT(), { saved, user } = useAccount(), { lang } = useLocale(), mine = useStored("sw_mine", MINE), recent = useStored("sw_recent", RECENT), [wishes, setWishes] = (0, import_react.useState)([]), [templates, setTemplates] = (0, import_react.useState)([]), [ready, setReady] = (0, import_react.useState)(!1), [wishIds, slugs] = [saved.wish.slice(0, 24).join(","), saved.template.slice(0, 24).join(",")];
  (0, import_react.useEffect)(() => {
    Promise.all([wishIds ? api("/wishes", { query: {
      ids: wishIds,
      lang
    } }) : null, slugs ? api("/templates", { query: {
      slugs,
      lang
    } }) : null]).then(([w, t2]) => {
      setWishes(w?.items ?? []), setTemplates(t2?.items ?? []);
    }).catch(() => {
    }).finally(() => setReady(!0));
  }, [
    wishIds,
    slugs,
    lang
  ]);
  let none = ready && !mine.length && !recent.length && !wishes.length && !templates.length, Row = ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
    className: "divide-y divide-line border-y border-line",
    children
  });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
      title: t("Saved"),
      lead: user ? t("Your favourites are kept in your account.") : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rich, {
        text: t("Kept in this browser. <a>Sign in</a> to have your favourites everywhere."),
        link: (x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
          to: "/signin",
          className: "link",
          children: x
        })
      }) })
    }),
    none && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
      className: "wrap",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Empty, {
        title: t("Nothing here yet"),
        children: [
          t("Tap the heart on a message or a card, and it will wait for you here. Greetings you create or open appear here too."),
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
            className: "link",
            to: "/greeting-templates",
            children: t("Look at the cards")
          })
        ]
      })
    }),
    mine.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      title: t("Greetings you made"),
      className: "py-6",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { children: mine.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
        className: "flex flex-wrap items-center gap-x-5 gap-y-1 py-3",
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
          to: `/g/${m.token}`,
          className: "me-auto text-lg font-semibold hover:text-accent",
          children: [m.title, m.to && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
            className: "font-normal text-muted",
            children: [" \xB7 ", m.to]
          })]
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
          className: "link py-2",
          to: `/manage/${m.token}#${m.manageToken}`,
          children: t("Manage")
        })]
      }, m.token)) })
    }),
    recent.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      title: t("Recently opened"),
      className: "py-6",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
        className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
        children: recent.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
          className: "relative flex items-center gap-3 rounded-card border border-line p-3 hover:border-accent",
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
            src: tile(r.scene, r.palette),
            alt: "",
            className: "h-14 w-18 rounded-lg object-cover"
          }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "min-w-0",
            children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
              to: `/g/${r.token}`,
              className: "block truncate font-semibold after:absolute after:inset-0 after:content-['']",
              children: r.title
            }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
              className: "truncate text-muted",
              children: r.from
            })]
          })]
        }, r.token))
      })
    }),
    wishes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      title: t("Messages"),
      className: "py-6",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
        className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
        children: wishes.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WishCard, { w }, w.id))
      })
    }),
    templates.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
      title: t("Cards"),
      className: "py-6",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TemplateGrid, { items: templates })
    })
  ] });
}
export {
  Saved as default,
  meta
};

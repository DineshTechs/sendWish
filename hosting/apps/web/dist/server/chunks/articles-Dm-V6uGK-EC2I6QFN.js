import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  PageHead
} from "./chunk-743HO3JB.js";
import {
  Link,
  __toESM,
  load,
  require_jsx_runtime,
  useLoaderData,
  useT
} from "./chunk-IBUHTQPL.js";

// apps/web/dist/server/assets/articles-Dm-V6uGK.js
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1), loader = (args) => load(args, "/articles"), meta = ({ t }) => ({
  title: t("Articles about festivals"),
  description: t("Short reads about festival dates, good wishes and kinder ways to celebrate."),
  langs: []
});
function Articles() {
  let t = useT(), { items } = useLoaderData();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
    title: t("Articles"),
    lead: t("Short reads for the days between festivals."),
    crumbs: [[t("nav.home"), "/"], [t("Articles")]]
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
    className: "wrap max-w-4xl divide-y divide-line",
    children: items.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
      className: "py-6",
      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
        className: "text-2xl",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
          to: `/articles/${a.slug}`,
          className: "hover:text-accent",
          children: a.title
        })
      }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "mt-1 text-lg text-muted",
        children: a.summary
      })]
    }, a.slug))
  })] });
}
export {
  Articles as default,
  loader,
  meta
};

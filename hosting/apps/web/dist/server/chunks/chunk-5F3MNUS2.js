import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  Link,
  __toESM,
  require_jsx_runtime,
  require_react
} from "./chunk-IBUHTQPL.js";

// apps/web/dist/server/assets/markdown-B9lVL5xK.js
var import_react = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
function inline(text) {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).map((part, i) => {
    let bold = /^\*\*(.+)\*\*$/.exec(part);
    if (bold) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: bold[1] }, i);
    let link = /^\[(.+)\]\((.+)\)$/.exec(part);
    if (!link) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: part }, i);
    let [, label, to] = link;
    return to.startsWith("/") && !to.startsWith("//") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
      className: "link",
      to,
      children: label
    }, i) : /^(https?:|mailto:)/.test(to) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
      className: "link",
      href: to,
      target: "_blank",
      rel: "noopener",
      children: label
    }, i) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: label }, i);
  });
}
function Markdown({ text }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    className: "max-w-[68ch] text-[1.13rem]",
    children: text.split(/\n{2,}/).map((block, i) => {
      let b = block.trim();
      return b.startsWith("### ") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
        className: "mt-7 text-2xl",
        children: inline(b.slice(4))
      }, i) : b.startsWith("## ") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
        className: "mt-10 text-3xl",
        children: inline(b.slice(3))
      }, i) : /^- /.test(b) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
        className: "mt-3 list-disc space-y-1.5 ps-6",
        children: b.split(/\n(?=- )/).map((l, k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: inline(l.replace(/^- /, "")) }, k))
      }, i) : b && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "mt-3.5",
        children: inline(b)
      }, i);
    })
  });
}

export {
  Markdown
};

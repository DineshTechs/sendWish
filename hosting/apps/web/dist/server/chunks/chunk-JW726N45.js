import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  Button,
  Check,
  Copy,
  Heart,
  Link,
  PenLine,
  Share2,
  __toESM,
  api,
  cn,
  copyText,
  fontOf,
  languageInfo,
  require_jsx_runtime,
  require_react,
  toast,
  useAccount,
  useAddress,
  useT
} from "./chunk-IBUHTQPL.js";

// apps/web/dist/server/assets/wish-card-b0bY7p4e.js
var import_react = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1), count = (id, type) => {
  api(`/wishes/${id}/events`, {
    body: { type },
    keepalive: !0
  }).catch(() => {
  });
};
function WishCard({ w, festival = !0, onRelated }) {
  let t = useT(), address = useAddress(), { isSaved, toggleSaved } = useAccount(), [copied, setCopied] = (0, import_react.useState)(!1), saved = isSaved("wish", w.id), info = languageInfo(w.lang), copy = async () => {
    if (!await copyText(w.text)) return void toast.error(t("Copying is blocked in this browser. Select the text and copy it."));
    setCopied(!0), setTimeout(() => setCopied(!1), 1800), count(w.id, "copy");
  }, share = async () => {
    let text = `${w.text}

${address(w.festival.wishesPath)}`;
    if (navigator.share) try {
      await navigator.share({ text });
    } catch {
      return;
    }
    else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    count(w.id, "share");
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
    className: "flex h-full flex-col rounded-card border border-line bg-surface p-5 shadow-soft",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        lang: w.lang,
        dir: info.dir,
        style: {
          fontFamily: w.lang === "en" ? void 0 : fontOf(w.lang),
          lineHeight: info.leading
        },
        className: cn("flex-1 whitespace-pre-line", w.text.length < 90 ? "text-xl" : "text-lg"),
        children: w.text
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
        className: "mt-3 text-[.92rem] text-muted",
        children: [festival && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
          className: "font-semibold text-gold-ink hover:underline",
          to: w.festival.wishesPath,
          children: w.festival.name
        }), w.categories.length > 0 && ", "] }), w.categories.slice(0, 2).map((c) => t(c.name)).join(", ")]
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "no-print mt-4 flex flex-wrap items-center gap-1.5",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            asChild: !0,
            size: "sm",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
              to: `/create?festival=${w.festival.slug}&wish=${w.id}`,
              children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, {}), t("common.useThis")]
            })
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "flex-1" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            variant: "ghost",
            size: "icon",
            onClick: copy,
            "aria-label": t(copied ? "common.copied" : "common.copy"),
            children: copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "text-leaf" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {})
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            variant: "ghost",
            size: "icon",
            onClick: share,
            "aria-label": t("common.share"),
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, {})
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            variant: "ghost",
            size: "icon",
            onClick: () => toggleSaved("wish", w.id),
            "aria-pressed": saved,
            "aria-label": t("common.save"),
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: cn(saved && "fill-accent text-accent") })
          })
        ]
      }),
      onRelated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
        type: "button",
        onClick: () => onRelated(w),
        className: "link no-print mt-2 self-start py-1 text-[.95rem]",
        children: t("Similar messages")
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
        className: "sr-only",
        role: "status",
        children: copied ? t("common.copied") : ""
      })
    ]
  });
}

export {
  WishCard
};

import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  Chips
} from "./chunk-R6YGZBR2.js";
import {
  PageHead
} from "./chunk-VKBDA46P.js";
import {
  Button,
  DateText,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Link,
  MINE,
  __toESM,
  api,
  forgetMine,
  require_jsx_runtime,
  require_react,
  toast,
  useLocation,
  useParams,
  useStored,
  useT
} from "./chunk-UGL56YRG.js";

// apps/web/dist/server/assets/manage-D2yAkYE9.js
var import_react = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1), meta = () => ({
  title: "Manage your greeting",
  noindex: !0
});
function Manage() {
  let t = useT(), { token = "" } = useParams(), { hash } = useLocation(), mine = useStored("sw_mine", MINE), key = hash.slice(1) || mine.find((m) => m.token === token)?.manageToken || "", [info, setInfo] = (0, import_react.useState)(null), [error, setError] = (0, import_react.useState)(""), headers = { "x-manage-token": key }, refresh = (0, import_react.useCallback)(() => {
    api(`/greetings/${token}/manage`, { headers: { "x-manage-token": key } }).then((i) => {
      setInfo(i), setError("");
    }, (e) => setError(e.message));
  }, [token, key]);
  if ((0, import_react.useEffect)(refresh, [refresh]), error) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
    title: t("We could not open this greeting"),
    lead: t("Use the private link you received when you made it, or open this page in the same browser.")
  });
  if (!info) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
    title: t("Your greeting"),
    lead: t("Loading")
  });
  let active = info.status === "ACTIVE", status = {
    ACTIVE: "Online",
    EXPIRED: "Ended",
    REVOKED: "Removed",
    BLOCKED: "Blocked by a moderator"
  }[info.status], setDays = async (expiryDays) => {
    try {
      setInfo(await api(`/greetings/${token}/manage`, {
        method: "PATCH",
        headers,
        body: { expiryDays }
      })), toast.success(t("Saved"));
    } catch (e) {
      toast.error(e.message);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
    title: info.title,
    lead: `${info.senderName}${info.recipientName ? ` \u2192 ${info.recipientName}` : ""}`
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "wrap max-w-3xl space-y-8",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
        className: "grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-4",
        children: [
          [t("Status"), status],
          [t("Opened"), info.views],
          [t("Shared"), info.shares],
          [t("Made theirs"), info.forwards]
        ].map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "bg-surface p-4",
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
            className: "text-muted",
            children: k
          }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
            className: "font-display text-2xl",
            children: v
          })]
        }, k))
      }),
      active && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
          to: `/g/${token}`,
          className: "link text-lg",
          children: t("Open the greeting")
        }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
          label: t("How long should the link work?"),
          value: null,
          onChange: (v) => setDays(Number(v)),
          options: [
            {
              value: "7",
              label: "7 days from now"
            },
            {
              value: "30",
              label: "30 days"
            },
            {
              value: "90",
              label: "90 days"
            },
            {
              value: "0",
              label: "No end date"
            }
          ]
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          className: "mt-3 text-muted",
          children: info.expiresAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
            t("It works until"),
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateText, { date: info.expiresAt }),
            "."
          ] }) : t("It has no end date.")
        })] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
          asChild: !0,
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            variant: "danger",
            children: t("Remove this greeting")
          })
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
          title: t("Remove this greeting?"),
          description: t("The link stops working at once and your phone number is deleted. This cannot be undone. Copies that other people made with their own names stay online."),
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "flex flex-wrap gap-3",
            children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
              asChild: !0,
              children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "outline",
                children: t("Keep it")
              })
            }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
              asChild: !0,
              children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "danger",
                onClick: async () => {
                  try {
                    await api(`/greetings/${token}/manage`, {
                      method: "DELETE",
                      headers
                    }), forgetMine(token), toast.success(t("Your greeting was removed")), setInfo({
                      ...info,
                      status: "REVOKED"
                    });
                  } catch (e) {
                    toast.error(e.message);
                  }
                },
                children: t("Remove it")
              })
            })]
          })
        })] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "text-muted",
        children: t("Keep the address of this page private. Anyone who has it can remove the greeting.")
      })
    ]
  })] });
}
export {
  Manage as default,
  meta
};

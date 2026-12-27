import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  ScheduledList
} from "./chunk-ABMBKJOM.js";
import {
  AuthForm
} from "./chunk-T255BNT3.js";
import {
  GreetingCard
} from "./chunk-WJYBIWL5.js";
import "./chunk-TSNBZFDV.js";
import {
  Field,
  Input
} from "./chunk-XRQHABQN.js";
import {
  PageHead
} from "./chunk-WOIAMWN7.js";
import {
  Button,
  DateText,
  Dialog,
  DialogContent,
  DialogTrigger,
  Link,
  __toESM,
  api,
  plural,
  require_jsx_runtime,
  require_react,
  toast,
  useAccount,
  useNavigate,
  useSearchParams,
  useT
} from "./chunk-4XMZKSJO.js";

// apps/web/dist/server/assets/account-Scyog-Qe.js
var import_react = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1), meta = () => ({
  title: "Your account",
  noindex: !0
}), say = (e) => {
  toast.error(e.message);
};
function Account() {
  let t = useT(), { user, ready, setUser, signOut } = useAccount(), navigate = useNavigate(), [greetings, setGreetings] = (0, import_react.useState)(null), [designs, setDesigns] = (0, import_react.useState)([]), [errors, setErrors] = (0, import_react.useState)({}), id = user?.id, [query, setQuery] = useSearchParams(), confirmed = query.get("email");
  (0, import_react.useEffect)(() => {
    confirmed && (confirmed === "confirmed" ? toast.success(t("Your email address is confirmed")) : toast.error(t("This link has ended. Ask for a new one when you schedule a wish.")), setQuery((q) => (q.delete("email"), q), { replace: !0 }));
  }, [
    confirmed,
    setQuery,
    t
  ]);
  let refresh = (0, import_react.useCallback)(() => {
    id && (api("/me/greetings").then(setGreetings, say), api("/me/designs").then((r) => setDesigns(r.items), say));
  }, [id]);
  if ((0, import_react.useEffect)(refresh, [refresh]), !ready) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
    title: t("Your account"),
    lead: t("Loading")
  });
  if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
    title: t("You are signed out"),
    lead: t("Sign in to see your scheduled wishes, greetings and designs.")
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    className: "wrap",
    children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
      className: "max-w-md",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthForm, { onDone: setUser })
    })
  })] });
  let save = async (form) => {
    setErrors({});
    try {
      setUser(await api("/me", {
        method: "PUT",
        body: Object.fromEntries(new FormData(form))
      })), toast.success(t("Saved"));
    } catch (e) {
      setErrors(e.fields ?? {}), say(e);
    }
  }, password = async (form) => {
    try {
      await api("/me/password", { body: Object.fromEntries(new FormData(form)) }), form.reset(), toast.success(t("Password changed. Other devices are signed out."));
    } catch (e) {
      say(e);
    }
  }, remove = async (withGreetings) => {
    try {
      await api(`/me${withGreetings ? "?greetings=1" : ""}`, { method: "DELETE" }), setUser(null), toast.success(t("Your account is deleted")), navigate("/");
    } catch (e) {
      say(e);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
    title: `Hello, ${user.name}`,
    lead: user.email,
    children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "mt-4 flex flex-wrap gap-3",
      children: [user.role && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
        asChild: !0,
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
          href: "/admin",
          children: t("Open the admin area")
        })
      }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
        variant: "outline",
        onClick: () => signOut().then(() => navigate("/"), say),
        children: t("Sign out")
      })]
    })
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "wrap grid gap-12 lg:grid-cols-[1.5fr_1fr]",
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "space-y-10",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScheduledList, {}),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
            className: "text-3xl",
            children: t("Your greetings")
          }),
          greetings?.items.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
            className: "mt-2 text-muted",
            children: [
              t("Greetings you create while signed in appear here."),
              " ",
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
                className: "link",
                to: "/create",
                children: t("Make one")
              })
            ]
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
            className: "mt-3 divide-y divide-line",
            children: greetings?.items.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
              className: "flex flex-wrap items-center gap-x-4 gap-y-1 py-3",
              children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "me-auto",
                children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                  className: "text-lg font-semibold",
                  children: [g.status === "ACTIVE" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
                    className: "hover:text-accent",
                    to: `/g/${g.token}`,
                    children: g.title
                  }) : g.title, g.recipientName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                    className: "font-normal text-muted",
                    children: [" \xB7 ", g.recipientName]
                  })]
                }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                  className: "text-muted",
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateText, {
                      date: g.createdAt,
                      style: "medium"
                    }),
                    ", ",
                    g.status === "ACTIVE" ? plural(g.views, "view") : {
                      REVOKED: "removed",
                      EXPIRED: "ended",
                      BLOCKED: "blocked"
                    }[g.status]
                  ]
                })]
              }), g.status === "ACTIVE" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
                asChild: !0,
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                  variant: "ghost",
                  size: "sm",
                  children: t("Remove")
                })
              }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
                title: t("Remove this greeting?"),
                description: t("The link stops working at once. This cannot be undone."),
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                  variant: "danger",
                  onClick: () => api(`/me/greetings/${g.token}`, { method: "DELETE" }).then(refresh, say),
                  children: t("Remove it")
                })
              })] })]
            }, g.token))
          })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
            className: "text-3xl",
            children: t("Saved designs")
          }),
          designs.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            className: "mt-2 text-muted",
            children: t("Use \u201CSave this design for later\u201D in the last step of a new greeting.")
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
            className: "mt-4 grid grid-cols-2 gap-5 sm:grid-cols-3",
            children: designs.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
              to: `/create?design=${x.id}`,
              className: "block overflow-hidden rounded-xl",
              "aria-label": t("Use {name}", { name: x.name }),
              children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GreetingCard, { card: {
                title: x.title,
                message: x.message,
                lang: x.lang,
                design: x.design,
                senderName: user.senderName ?? user.name
              } })
            }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
              className: "mt-1 flex items-center justify-between gap-2",
              children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                className: "truncate font-semibold",
                children: x.name
              }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
                variant: "ghost",
                size: "sm",
                onClick: () => api(`/me/designs/${x.id}`, { method: "DELETE" }).then(refresh, say),
                children: t("Remove")
              })]
            })] }, x.id))
          })
        ] })
      ]
    }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "space-y-10",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
          noValidate: !0,
          className: "space-y-4",
          onSubmit: (e) => {
            e.preventDefault(), save(e.currentTarget);
          },
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
              className: "text-3xl",
              children: t("Your details")
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
              label: t("Account name"),
              error: errors.name,
              children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
                ...p,
                name: "name",
                defaultValue: user.name,
                maxLength: 60,
                autoComplete: "name"
              })
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
              label: t("Name on your cards"),
              hint: t("Fills in the form for you."),
              error: errors.senderName,
              children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
                ...p,
                name: "senderName",
                defaultValue: user.senderName ?? "",
                maxLength: 60
              })
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
              label: t("Phone number"),
              hint: t("Only fills in the form. It appears on a card only when you turn it on there."),
              error: errors.senderPhone,
              children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
                ...p,
                name: "senderPhone",
                type: "tel",
                dir: "ltr",
                defaultValue: user.senderPhone ?? "",
                autoComplete: "tel"
              })
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
              type: "submit",
              children: t("Save")
            })
          ]
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
          className: "space-y-4",
          onSubmit: (e) => {
            e.preventDefault(), password(e.currentTarget);
          },
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
              className: "text-3xl",
              children: t("Password")
            }),
            user.hasPassword && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
              label: t("Current password"),
              children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
                ...p,
                name: "current",
                type: "password",
                autoComplete: "current-password",
                required: !0
              })
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
              label: t("New password"),
              hint: t("At least 10 characters."),
              children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
                ...p,
                name: "password",
                type: "password",
                autoComplete: "new-password",
                minLength: 10,
                required: !0
              })
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
              type: "submit",
              variant: "outline",
              children: t("Change password")
            })
          ]
        }),
        !user.role && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
          asChild: !0,
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            variant: "danger",
            children: t("Delete my account")
          })
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
          title: t("Delete your account?"),
          description: t("Your details, favourites and saved designs are deleted at once. This cannot be undone."),
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "grid gap-3",
            children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
              variant: "danger",
              onClick: () => remove(!0),
              children: t("Delete it and remove my greetings")
            }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
              variant: "danger",
              onClick: () => remove(!1),
              children: t("Delete it but keep my greetings online")
            })]
          })
        })] })
      ]
    })]
  })] });
}
export {
  Account as default,
  meta
};

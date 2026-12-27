import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  Field,
  Input,
  Toggle
} from "./chunk-XRQHABQN.js";
import {
  PageHead
} from "./chunk-WOIAMWN7.js";
import {
  Button,
  Link,
  __toESM,
  api,
  require_jsx_runtime,
  require_react,
  useAccount,
  useNavigate,
  useSite,
  useT
} from "./chunk-4XMZKSJO.js";

// apps/web/dist/server/assets/rolldown-runtime-D3KUYPsf.js
var __defProp = Object.defineProperty, __exportAll = (all, flags) => {
  let target = Object.setPrototypeOf({}, null);
  for (var name in all) __defProp(target, name, {
    get: all[name],
    enumerable: !0
  });
  return flags & 1 || __defProp(target, Symbol.toStringTag, { value: "Module" }), flags & 2 ? target : Object.preventExtensions(target);
};

// apps/web/dist/server/assets/signin-Do6P95j8.js
var import_react = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
function SenderName({ value, onChange, error, hint }) {
  let t = useT();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
    label: t("forward.name"),
    error,
    hint,
    children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
      ...p,
      name: "senderName",
      required: !0,
      maxLength: 60,
      autoComplete: "name",
      value,
      onChange: (e) => onChange(e.target.value)
    })
  });
}
function MoreNames({ value, onChange, errors }) {
  let t = useT(), optional = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
    className: "font-normal text-muted",
    children: [
      " (",
      t("common.optional"),
      ")"
    ]
  });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
      label: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [t("forward.recipient"), optional] }),
      error: errors.recipientName,
      children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
        ...p,
        name: "recipientName",
        maxLength: 60,
        autoComplete: "off",
        value: value.recipientName,
        onChange: (e) => onChange({ recipientName: e.target.value })
      })
    }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
      label: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [t("forward.phone"), optional] }),
      error: errors.senderPhone,
      hint: t("forward.phoneNote"),
      children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
        ...p,
        name: "senderPhone",
        type: "tel",
        inputMode: "tel",
        dir: "ltr",
        maxLength: 24,
        autoComplete: "tel",
        value: value.senderPhone,
        onChange: (e) => onChange({
          senderPhone: e.target.value,
          ...e.target.value ? {} : { showPhone: !1 }
        })
      })
    }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, {
      label: t("forward.showPhone"),
      checked: value.showPhone,
      disabled: !value.senderPhone.trim(),
      onChange: (showPhone) => onChange({ showPhone })
    })
  ] });
}
function NamesForm({ value, onChange, errors, nameHint }) {
  let set = (change) => onChange({
    ...value,
    ...change
  });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-5",
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SenderName, {
      value: value.senderName,
      onChange: (senderName) => set({ senderName }),
      error: errors.senderName,
      hint: nameHint
    }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoreNames, {
      value,
      onChange: set,
      errors
    })]
  });
}
var Trap = ({ onChange }) => {
  let t = useT();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    "aria-hidden": !0,
    className: "pointer-events-none absolute size-px overflow-hidden opacity-0",
    children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [t("Website"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
      name: "website",
      tabIndex: -1,
      autoComplete: "off",
      onChange: (e) => onChange(e.target.value)
    })] })
  });
}, signin_exports = /* @__PURE__ */ __exportAll({
  AuthForm: () => AuthForm,
  default: () => SignIn,
  meta: () => meta,
  useAuthForm: () => useAuthForm
}), meta = () => ({
  title: "Sign in",
  noindex: !0
});
function useAuthForm(onDone) {
  let [errors, setErrors] = (0, import_react.useState)({}), [busy, setBusy] = (0, import_react.useState)(!1);
  return {
    errors,
    setErrors,
    busy,
    submit: async (path, body) => {
      setBusy(!0), setErrors({});
      try {
        onDone(await api(path, { body }));
      } catch (e) {
        let { fields = {}, message } = e;
        setErrors(Object.keys(fields).length ? fields : { form: message });
      }
      setBusy(!1);
    }
  };
}
function AuthForm({ onDone, startFresh = !1, next }) {
  let t = useT(), site = useSite(), [fresh, setFresh] = (0, import_react.useState)(startFresh), trap = (0, import_react.useRef)(""), { errors, setErrors, busy, submit } = useAuthForm(onDone);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-5",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
        noValidate: !0,
        className: "space-y-5",
        onSubmit: (e) => {
          e.preventDefault();
          let f = Object.fromEntries(new FormData(e.currentTarget));
          submit(fresh ? "/auth/signup" : "/auth/signin", {
            ...f,
            website: trap.current
          });
        },
        children: [
          fresh && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
            label: t("Name"),
            error: errors.name,
            children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
              ...p,
              name: "name",
              autoComplete: "name",
              required: !0,
              maxLength: 60
            })
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
            label: t("Email address"),
            error: errors.email,
            children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
              ...p,
              name: "email",
              type: "email",
              autoComplete: "email",
              required: !0
            })
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
            label: t("Password"),
            error: errors.password,
            hint: fresh ? t("At least 10 characters. A short sentence works well. We cannot reset it by email yet, so keep it safe.") : void 0,
            children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
              ...p,
              name: "password",
              type: "password",
              autoComplete: fresh ? "new-password" : "current-password",
              required: !0
            })
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trap, { onChange: (v) => trap.current = v }),
          errors.form && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            role: "alert",
            className: "font-semibold text-danger",
            children: errors.form
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            type: "submit",
            size: "lg",
            className: "w-full",
            disabled: busy,
            children: t(fresh ? "Create account" : "Sign in")
          })
        ]
      }),
      site.google && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
        asChild: !0,
        variant: "outline",
        size: "lg",
        className: "w-full",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
          href: `/api/v1/auth/google${next ? `?next=${encodeURIComponent(next)}` : ""}`,
          children: t("Continue with Google")
        })
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
        t(fresh ? "Already have an account?" : "New here?"),
        " ",
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
          type: "button",
          className: "link",
          onClick: () => {
            setFresh(!fresh), setErrors({});
          },
          children: t(fresh ? "Sign in" : "Create an account")
        })
      ] })
    ]
  });
}
function SignIn() {
  let t = useT(), navigate = useNavigate(), { user, setUser } = useAccount();
  return user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
    title: `Hello, ${user.name}`,
    lead: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      t("You are signed in."),
      " ",
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
        className: "link",
        to: "/account",
        children: t("Open your account")
      })
    ] })
  }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHead, {
    title: t("Sign in"),
    lead: t("Only if you like. Making, opening and forwarding greetings never needs an account. You need one to schedule a wish, and it keeps your favourites and designs on every device.")
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    className: "wrap",
    children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
      className: "max-w-md",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthForm, { onDone: (a) => {
        setUser(a), navigate("/saved");
      } })
    })
  })] });
}

export {
  SenderName,
  MoreNames,
  NamesForm,
  Trap,
  signin_exports,
  AuthForm
};

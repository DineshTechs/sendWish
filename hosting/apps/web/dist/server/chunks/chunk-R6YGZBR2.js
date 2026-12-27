import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  __toESM,
  cn,
  dist_exports,
  require_jsx_runtime,
  require_react,
  useT
} from "./chunk-UGL56YRG.js";

// apps/web/dist/server/assets/form-C7SK4y68.js
var import_react = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1), control = "w-full min-h-12 rounded-xl border border-line bg-surface px-4 text-ink placeholder:text-muted/80 focus:border-accent focus:outline-3 focus:outline-accent/25 aria-invalid:border-danger", Input = ({ className, ...p }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
  className: cn(control, className),
  ...p
}), Textarea = ({ className, ...p }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
  className: cn(control, "py-3 leading-normal", className),
  ...p
}), Select = ({ className, ...p }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
  className: cn(control, "pe-8", className),
  ...p
});
function Field({ label, hint, error, className, children }) {
  let id = (0, import_react.useId)();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className,
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
        htmlFor: id,
        className: "mb-1.5 block font-semibold",
        children: label
      }),
      children({
        id,
        "aria-describedby": error || hint ? `${id}-d` : void 0,
        ...error ? { "aria-invalid": !0 } : {}
      }),
      (error || hint) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        id: `${id}-d`,
        className: cn("mt-1.5 text-[.95rem]", error ? "font-semibold text-danger" : "text-muted"),
        role: error ? "alert" : void 0,
        children: error ?? hint
      })
    ]
  });
}
function Toggle({ label, hint, checked, onChange, disabled }) {
  let id = (0, import_react.useId)();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "flex items-start justify-between gap-4",
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
      htmlFor: id,
      className: "font-semibold",
      children: [label, hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
        className: "block text-[.95rem] font-normal text-muted",
        children: hint
      })]
    }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(dist_exports.Root, {
      id,
      checked,
      disabled,
      onCheckedChange: onChange,
      className: "relative mt-0.5 h-7 w-12 shrink-0 rounded-full bg-muted/45 transition-colors data-[state=checked]:bg-accent disabled:opacity-50",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(dist_exports.Thumb, { className: "block size-5.5 translate-x-0.75 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-5.75" })
    })]
  });
}
function Chips({ label, options, value, onChange, hideLabel }) {
  let t = useT(), name = (0, import_react.useId)();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
    className: cn("mb-2 font-semibold", hideLabel && "sr-only"),
    children: label
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    className: "flex flex-wrap gap-2",
    children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
      className: "relative flex min-h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-[.98rem] transition-colors has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent hover:border-accent",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
          type: "radio",
          name,
          className: "absolute opacity-0",
          checked: o.value === value,
          onChange: () => onChange(o.value)
        }),
        o.swatch && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
          className: "size-4 rounded-full border border-white/40",
          style: { background: o.swatch }
        }),
        typeof o.label == "string" ? t(o.label) : o.label
      ]
    }, String(o.value)))
  })] });
}

export {
  Input,
  Textarea,
  Select,
  Field,
  Toggle,
  Chips
};

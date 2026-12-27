import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  LOCALE_DATA,
  __toESM,
  require_jsx_runtime,
  require_react,
  useLocale
} from "./chunk-ZILCCBIF.js";

// apps/web/dist/server/assets/countdown-BY3iVLTe.js
var import_react = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1), SHORT = {
  day: "days",
  hour: "hours",
  minute: "min",
  second: "sec"
}, label = (lang, unit) => LOCALE_DATA[lang]?.units[unit] ?? SHORT[unit];
function msUntil(date, tz, now = Date.now()) {
  let utc = Date.parse(`${date}T00:00:00Z`), offset = (at) => {
    let p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric"
    }).formatToParts(at).map((x) => [x.type, Number(x.value)]));
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(at / 1e3) * 1e3;
  };
  return utc - offset(utc - offset(utc)) - now;
}
function Countdown({ date, tz, className }) {
  let { lang } = useLocale(), [left, setLeft] = (0, import_react.useState)(null);
  if ((0, import_react.useEffect)(() => {
    let tick = () => setLeft(msUntil(date, tz));
    tick();
    let timer = setInterval(tick, 1e3);
    return () => clearInterval(timer);
  }, [date, tz]), left !== null && left <= 0) return null;
  let s = left === null ? null : Math.floor(left / 1e3), parts = [
    [label(lang, "day"), s && Math.floor(s / 86400)],
    [label(lang, "hour"), s && Math.floor(s / 3600) % 24],
    [label(lang, "minute"), s && Math.floor(s / 60) % 60],
    [label(lang, "second"), s && s % 60]
  ];
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    role: "timer",
    "aria-live": "off",
    className,
    children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
      className: "flex gap-4",
      children: parts.map(([name, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "min-w-11",
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
          className: "font-display text-3xl leading-none tabular-nums",
          children: value === null ? "\u2013" : String(value).padStart(2, "0")
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
          className: "mt-1 text-[.9rem] opacity-80",
          suppressHydrationWarning: !0,
          children: name
        })]
      }, name))
    })
  });
}

export {
  Countdown
};

import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));

// apps/web/dist/server/assets/civil-lizuiypQ.js
var DAY = 864e5, iso = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10), toUtc = (date) => /* @__PURE__ */ new Date(`${date}T00:00:00Z`), addDays = (date, days) => new Date(toUtc(date).getTime() + days * DAY).toISOString().slice(0, 10), weekdayOf = (date) => toUtc(date).getUTCDay();
function monthRange(year, month) {
  return [iso(year, month, 1), addDays(iso(year, month + 1, 1), -1)];
}

export {
  addDays,
  weekdayOf,
  monthRange
};

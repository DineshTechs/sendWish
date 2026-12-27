# UtsavWish architecture

UtsavWish is a festival encyclopedia, a calendar and a greeting-card maker. Its core is one loop:
**create a greeting, share the link, let the recipient make it theirs, share again**.

## Scheduled wishes

`modules/schedule.ts` looks for due wishes every 15 seconds. Each one is taken by a single server (`FOR UPDATE SKIP LOCKED`), so several servers can run together. A reminder is a browser notification (`lib/push.ts`) that opens the account page with a WhatsApp button, plus an email if a mail service is connected. "Email it for me" sends the card to the recipient (`lib/mail.ts`). Failed deliveries are tried again after 1, 4, 9 and 16 minutes. No website can send from a person's own WhatsApp, so that last tap stays with the sender.

## Shape

One Node process serves everything: the JSON API, server-rendered public pages, preview images and the admin app.
PostgreSQL is the only required service. Object storage (Cloudflare R2) and Google sign-in are optional and switch on through environment variables.

```
apps/
  server/            Express, TypeScript
    prisma/          schema, migrations, seed
    src/modules/     one file or group per domain: festivals, calendar, wishes, templates,
                     greetings, media, accounts, admin, analytics, seo
    src/lib/         config, database, cache, security, storage, logging
  web/               React, Vite, Tailwind, shadcn-style components
    src/pages/       public pages (server-rendered)
    src/admin/       admin app (lazy-loaded, never server-rendered)
    src/greeting/    greeting card renderer, creator, forwarding panel
    src/components/  shared UI
packages/
  shared/            languages, validation schemas, API types, share-link builder
  calendar/          festival date engine (no I/O, fully unit-tested)
  templates/         scenes, themes and layouts that draw a greeting (no I/O)
  content/           launch content: festivals, wishes, templates, UI translations
```

## Key decisions

### Server-side rendering with Vite
The brief asks for React and Vite, and also for strong SEO and WhatsApp previews. Link-preview crawlers do not run JavaScript, so a client-only app would share as a blank card. Express renders the React routes to HTML with their data, title and Open Graph tags, then the browser takes over.

### Dates are computed, not typed in
Each festival stores a **rule**, never a future date. The engine supports:

| Rule | Used for | Method | Confidence |
| --- | --- | --- | --- |
| `fixed` | Independence Day, Christmas | Gregorian month and day | exact |
| `nthWeekday` | Mother's Day, Thanksgiving | weekday arithmetic | exact |
| `easter` | Good Friday, Pentecost | Gregorian computus | exact |
| `tithi` | Diwali, Holi, Janmashtami | Sun and Moon positions, Lahiri ayanamsa, tithi at sunrise, noon, dusk or midnight | calculated |
| `sankranti` | Makar Sankranti, Baisakhi, Vishu | Sun entering a sidereal sign | calculated |
| `nakshatra` | Onam | Moon's nakshatra within a solar month | calculated |
| `hijri` | Eid, Ramadan | Umm al-Qura calendar, with a regional day offset | expected, subject to moon sighting |
| `chinese`, `hebrew`, `persian` | Lunar New Year, Hanukkah, Nowruz | Unicode calendar data | calculated |

An administrator can override any occurrence for any region. An override stores its source and who verified it, and always wins over the calculation.

### Forwarding creates a copy
A greeting is an immutable row with a snapshot of its message and design. "Make this wish yours" inserts a **new** row with its own 128-bit random token and a pointer to its parent. The forward endpoint accepts only sender and recipient details, so nobody can alter the original, or change the template or message while forwarding.

### Phone numbers
A phone number is stored only when the sender turns on "Show my number". Otherwise the server discards it before saving, so there is nothing to leak. If a recipient changes the name but leaves the previous sender's number in the form, the number is dropped, not carried forward.

### One drawing engine
Scenes (diyas, rangoli, crescent, fireworks and so on) are original SVG functions in `packages/templates`. The browser, the preview image, the downloadable image and the PDF all use the same functions. In generated pictures, text is shaped with HarfBuzz and drawn as outlines, because the picture library misplaces Hindi and Tamil vowel signs. Cards animate with CSS, so a greeting is readable before any script loads; Framer Motion opens the envelope. A new festival is a palette plus a scene, not new code.

### Offline
`public/sw.js` keeps public pages a visitor has opened. Greetings, manage links, accounts and the admin area are never stored. Raise `VERSION` in that file when its rules change.

### Languages
Every public URL has an optional language prefix (`/hi/festivals/diwali`). A visitor's first page opens in the language of the browser (`languageFor` in `apps/server/src/web.ts`). A choice made in the header is remembered in the cookie `sw_lang` and always wins. Visitors who arrive from a search result stay on the page they chose, and crawlers are not redirected.

Interface text is written as the English phrase, `t('Save picture')`, with translations in `packages/content/src/ui/phrases`. A test fails when a phrase has no translation. Festival names, greetings and summaries are in `packages/content/src/local`. Date words come from `apps/web/src/lib/locale-data.ts`, because Chrome has no Punjabi or Odia dates; `node scripts/locale-data.mjs` writes that file.

### Search
Every festival has a page, a wishes page and pictures at `/images/{language}/{festival}-wishes.jpg`. The calendar has a page for each year and month. A page is offered to search engines in a language only when its main text exists in it: name and summary for a festival, four messages for a wishes page. An administrator can switch a language off for search engines. The sitemap lists every language version with `hreflang` and pictures.

## Security

Validated input on every route, parameterised queries through Prisma, scrypt password hashes, HTTP-only session cookies, origin checks on state-changing requests, rate limits by purpose, a strict Content Security Policy, re-encoded uploads with metadata removed, and an audit log of admin actions.

## Versions

Prisma is pinned to 7.x: version 8 of the CLI has no matching `@prisma/client` release. TypeScript is pinned to 6.x because the lint tooling does not support 7 yet.

## Ready copies of public pages

`apps/server/src/lib/pages.ts` keeps finished public pages in memory, compressed, up to 20 MB. A copy serves everyone for a minute. After that visitors still get it at once while a new one is made in the background, for at most ten minutes. The key is the address, the chosen colours and the chosen place, and these are the only two cookies a page is ever made with. Greetings, accounts, search, the admin area and any address with a question mark are made for each visit. Every admin change throws all copies away (`clearCache`). Changes made straight in the database, such as `npm run db:production`, show after a few minutes or a restart.

## Google Analytics

The Measurement ID is set in the admin panel under "Google and Bing". `apps/web/src/lib/google.ts` loads Google's script only after a visitor says yes to a question that names Google. It is switched off on greetings, the share screen, accounts, searches and the admin area. The script also writes reports by itself, with full addresses, and which ones depends on settings in the Google account. So `google-filter.ts` stands in front of `fetch`, `sendBeacon` and `XMLHttpRequest` and lets through only known events of public pages, with cleaned addresses and one page view per page. A new private page must be added to `PRIVATE` there, and a public page that shows a private link must call `pauseGoogle()`. Google's addresses are in the security rules only while an ID is set.

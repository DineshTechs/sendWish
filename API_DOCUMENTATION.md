# API

Base address: `/api/v1`. Requests and answers are JSON.

- `lang` (`en hi bn pa gu mr ta te kn ml or ur`) chooses the language. `country`, `state` and `tz` choose the place and time zone for dates.
- Lists that have pages accept `page` and return `items`, `total`, `page` and `pages`.
- Errors look like `{"error": {"code": "invalid", "message": "...", "fields": {"senderName": "..."}}}` with status 400, 401, 403, 404, 410 (greeting ended or removed), 413 or 429.
- State-changing requests from other websites are refused. Sessions use an HTTP-only cookie.
- Limits count per network address and are multiplied by `RATE_LIMIT_SCALE` (default 5), except sign-in attempts.

## Greetings

### `POST /greetings`

```json
{
  "festival": "diwali", "template": "diwali-traditional", "lang": "en",
  "title": "Happy Diwali", "message": "May every lamp bring you peace.",
  "senderName": "Anita", "senderPhone": "+919876543210", "showPhone": false, "recipientName": "Ravi",
  "expiryDays": 0,
  "design": { "scene": "lights", "palette": "marigold", "layout": "spread", "tone": "dark", "font": "rozha", "animation": "rise", "effect": "fireworks", "opening": "none", "textColour": null, "background": null, "music": false }
}
```

Required: `festival`, `title`, `message` (up to 700 characters, no web links), `senderName`, `design`. `expiryDays` is 0 (no end), 7, 30 or 90. Optional `photoId` comes from `POST /media/photos`, `wishId` from the library. The phone number is discarded unless `showPhone` is true.

Answer, 201: `{"token", "url", "manageToken"}`. `manageToken` is shown only once.

### `POST /greetings/:token/forward`

Body: `senderName`, optional `senderPhone`, `showPhone`, `recipientName`. Anything else is ignored. Creates a new greeting with the same card and message, and returns a new `token`, `url` and `manageToken`. The original does not change.

| Request | Purpose |
| --- | --- |
| `GET /greetings/:token` | The card. Never includes a hidden phone number, the parent or the owner |
| `POST /greetings/:token/view`, `/share` `{channel}` | Count an opening or a share |
| `POST /greetings/:token/report` `{reason, details}` | `abusive spam impersonation privacy other` |
| `GET PATCH DELETE /greetings/:token/manage` | Owner only, with header `X-Manage-Token`. `PATCH {expiryDays}` changes the end, `DELETE` removes it |
| `GET /greetings/:token/card.png`, `card.pdf`, `qr.svg` | Downloads |
| `POST /media/photos` | Form upload, field `file`. Returns `{id, url}` |

## Festivals, calendar and library

| Request | Purpose |
| --- | --- |
| `GET /festivals?category=&kind=&q=` | All festivals with their next date |
| `GET /festivals/:slug` | Full page: sections, sources, regions, coming dates with confidence |
| `GET /festivals/:slug.ics?date=&remind=` | Calendar file, with an optional reminder in days |
| `GET /festival-categories` | Categories |
| `GET /calendar?year=&month=`, `?range=` (`today`, `tomorrow`, `week` or `month`) or `?from=&to=`; `/calendar.ics`; `/calendar/upcoming?limit=` | Dates, up to two years at once |
| `GET /wishes?festival=&wishLang=&category=&q=&sort=&ids=` | Messages |
| `GET /wishes/by-date?country=&state=&tz=&lang=` | Messages grouped by occasion, nearest date first |
| `GET /wishes/random?festival=&wishLang=&exclude=`, `/wishes/:id/related` | Random and similar messages |
| `POST /wishes/:id/events` `{type: copy or share}` | Count a use |
| `GET /wish-categories`, `/template-styles` | Filter lists |
| `GET /templates?festival=&style=&slugs=`, `/templates/:slug` | Cards |
| `GET /home`, `/site`, `/search?q=`, `/articles`, `/pages/:slug`, `/resolve` | Pages and texts |
| `POST /analytics/visit` | Sent only after the visitor agreed |
| `GET /health` | 200 when the database has its tables and festivals, otherwise 500 or 503 |

## Accounts

| Request | Purpose |
| --- | --- |
| `POST /auth/signup` `{name, email, password}`, `/auth/signin` `{email, password}`, `/auth/signout`, `GET /auth/me` | Session |
| `GET /me/schedules`, `POST /me/schedules` `{token, channel: REMINDER or EMAIL, email?, date, time, timezone}` | Scheduled wishes. The only feature that needs an account |
| `PATCH /me/schedules/:id` `{date, time, timezone}`, `DELETE /me/schedules/:id`, `POST /me/schedules/:id/done` | Move, cancel, mark as sent |
| `GET /me/schedules/:id/reminder.ics` | Calendar file with an alarm |
| `POST /me/devices`, `/me/devices/test`, `/me/devices/remove` | Browser notifications on this device |
| `POST /me/verify-email`, `GET /auth/verify` | Confirm the account's own address; needed before emailing others |
| `GET` and `POST /email/stop/:id/:code` | A recipient stops these emails |
| `GET /auth/google` | Google sign-in, when configured |
| `PUT /me`, `POST /me/password`, `DELETE /me?greetings=1` | Profile, password, delete the account (and its greetings) |
| `GET /me/greetings`, `DELETE /me/greetings/:token` | Own greetings |
| `GET /me/favorites`, `PUT` and `DELETE /me/favorites/:kind/:ref` | `wish`, `template` or `greeting` |
| `GET POST /me/designs`, `DELETE /me/designs/:id` | Saved designs |

## Admin

Under `/admin`, for staff. Each needs the permission shown. Changes are logged.

| Area | Requests | Permission |
| --- | --- | --- |
| Overview | `GET /dashboard?days=` | `analytics.view` |
| Festivals | `GET POST /festivals`, `GET PUT DELETE /festivals/:id`, `GET /festivals/export`, `POST /festivals/import`, `POST /festivals/preview-dates`, `/festival-categories`, `/broken-links` | `festivals.view`, `.edit`, `.delete` |
| Messages | `/wishes`, `GET /wishes/export` (CSV), `POST /wishes/import` `{csv}` or `{items}` | `wishes.edit` |
| Templates | `/templates`, `POST /media/background` | `templates.edit` |
| Content | `/pages`, `PUT /homepage`, `/languages`, `/translations`, `POST /translations/ui` | `content.edit` |
| Reports | `GET /reports?status=`, `POST /reports/:id` `{action: block, blockChain, dismiss, restore}` | `reports.manage` |
| People | `/users`, `POST /users/:id/status`, `GET /activity` | `users.manage` |
| Staff | `POST /users`, `POST /users/:id/role` | `staff.manage` |
| Settings | `GET PUT /settings` | `settings.edit` |
| Google and Bing | `GET PUT /seo`, `POST /seo/indexnow` | `settings.edit` |

Roles: Super Admin, Admin, Editor, Content Manager ([roles.ts](apps/server/src/modules/roles.ts)).

## Outside the API

`/og/greeting/:token.jpg`, `/og/festival/:slug.jpg`, `/og/site.jpg` and `/og/calendar/:year/:month.jpg` are link previews. `/images/:lang/:festival-wishes.jpg` and `-1` to `-4` are pictures for the festival pages (without `:lang` for English). `/art/v1/...` are drawings. `/sitemap.xml` and `/robots.txt` are generated.

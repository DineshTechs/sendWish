# Deployment

One Node.js process and one PostgreSQL database. Any Linux server or Node host with a persistent process works.

## 1. Before you start

- A domain with HTTPS. The server refuses to start in production without an `https://` `PUBLIC_URL` (localhost is allowed for trials).
- Node.js 22.22 or newer and PostgreSQL 15 or newer.
- For photos: Cloudflare R2, or a persistent `uploads/` folder. Many hosts erase local files on every release, so use R2 there.

## 2. Settings

Copy `.env.example` to `.env` on the server, or use the host's secret settings. Never commit `.env`.

| Name | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `PUBLIC_URL` | `https://your-domain` without a final slash |
| `DATABASE_URL` | PostgreSQL address. Use TLS if it is on another machine |
| `APP_SECRET` | 32 or more random characters, different from development |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First administrator. Remove the password line after the first seed |
| `TRUST_PROXY` | Number of proxies in front: 1 for Nginx, 2 for Cloudflare and Nginx. **A wrong number makes the visitor limits treat everyone as one person, or lets people avoid them** |
| `CLIENT_IP_HEADER` | `x-real-ip` on Railway, otherwise empty. Only use a header that the host sets itself, because visitors could fake any other |
| `RATE_LIMIT_SCALE` | 5 is the default. Raise it if real visitors are stopped on a festival day |
| `S3_...` | R2 address, bucket, keys and the bucket's public address |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional. Callback: `https://your-domain/api/v1/auth/google/callback` |

## 3. Install and start

```
npm ci
npm run build
npm run db:migrate
npm run db:seed
npm start
```

Install all packages, not only production ones: building and migrating need them. Run `db:seed` at every release: it is safe to repeat, adds new content once, leaves edited entries alone and does not bring back deleted ones.

Keep it running with systemd:

```ini
[Unit]
Description=UtsavWish
After=network.target

[Service]
User=sendwish
WorkingDirectory=/srv/sendwish
ExecStart=/usr/bin/node apps/server/dist/index.js
Restart=always

[Install]
WantedBy=multi-user.target
```

Nginx in front (HTTPS lines from your certificate tool):

```nginx
location / {
  proxy_pass http://127.0.0.1:3000;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto $scheme;
  client_max_body_size 12m;
}
```

Set `HOST=127.0.0.1` so that the site is reachable only through Nginx.

### On Railway

Add a PostgreSQL service and a service from the GitHub repository. Railway does not read these commands from the repository, so set them on the service, and change them there when they change here:

- Build: `npm run build`
- Pre-deploy: `npm run db:migrate && npm run db:seed`
- Start: `node apps/server/dist/index.js`
- Health check: `/api/v1/health`

Every push to `main` goes to the live site, so run the tests before pushing. Set these variables besides the ones in section 2:

| Name | Value |
| --- | --- |
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` |
| `NPM_CONFIG_INCLUDE` | `dev`. The build needs the development packages |
| `RAILPACK_NODE_VERSION` | `24` |
| `TRUST_PROXY` | `1` |
| `CLIENT_IP_HEADER` | `x-real-ip` |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | A pair of keys, needed for reminders in the browser |

Create the public domain before the first release, because `PUBLIC_URL` needs it. Turn off sleeping (Serverless), so that reminders go out on time. Files on the disk are lost at every release: use R2 for photos, or attach a volume at `/app/uploads`.

### With a Supabase database

Use the "Session pooler" address (port 5432, not 6543) and end it with `?uselibpqcompat=true&sslmode=require`. Supabase signs its own certificate, so a plain `sslmode=require` is refused. The connection is encrypted, but the certificate is not checked; for that, add `sslrootcert` with Supabase's certificate file.

On a Node.js hosting plan, check that it offers Node.js 22.22 or newer, that the app keeps running when nobody visits (reminders depend on it), and whether `uploads/` survives a deploy.

### On a small hosting plan that cannot build (MilesWeb)

Shared Node.js plans often limit threads and memory, and installing or building then stops with "pthread_create: Resource temporarily unavailable". The folder `hosting/` in the repository therefore holds the finished site with its packages for Linux (x64, glibc). Nothing is installed or built on the server.

- Update the server: `git pull`, then restart the app.
- Start command, from the repository folder: `node --v8-pool-size=1 --max-semi-space-size=4 --max-old-space-size=320 hosting/apps/server/dist/index.js`. `npm start` works too, but keeps a second Node.js process running and uses more memory.
- Settings: in the panel, or in a file named `.env.production` one folder above the repository, which `npm start` finds by itself (with the direct command, add `--env-file=../.env.production`). Use `UV_THREADPOOL_SIZE=2` too.
- Photos are stored in `hosting/uploads`, which git ignores, so a pull keeps them. Do not run `git clean -x`.
- **After every change to the site, run `npm run pack:linux` and commit `hosting/` together with the change.** Otherwise the server keeps the old version. The command also keeps the page parts of the last five pushed versions, so tabs that were open during an update keep working.
- Database: fill in `.env.production` on your own computer and run `npm run db:production`, before the pull, whenever an update changes the tables or adds content. It only adds, and is safe to repeat. On Supabase, turn off the Data API in the project settings: the site does not use it, and it can offer the tables on the web.

## 4. CDN

With Cloudflare, the default rules are right: `/assets`, `/art` and `/uploads` are cached, pages are not. **Do not add a "cache everything" rule.** Greeting and account pages are private.

## 5. Updates and backups

Update: `npm run backup`, get the new code, `npm ci`, `npm run build`, `npm run db:migrate`, restart. The site finishes open requests before it stops.

Run `npm run backup` every night from cron, copy the folder to another place, and try a restore from time to time. Watch `GET /api/v1/health`.

Visitor limits and short caches live in the memory of the process. Run one process; it is enough for a large audience behind a CDN. Before running several, move the limits to a shared store such as Redis.

## 6. Before you announce it

- [ ] Have native readers check each language, then mark it reviewed in Admin, Languages. Until then search engines skip it.
- [ ] Have someone who knows each tradition check the festival texts and dates, and mark them reviewed.
- [ ] Have a lawyer read the Privacy, Terms and Disclaimer pages.
- [ ] Fill in the contact email and social pages in Admin, Settings.
- [ ] Send a greeting to a real phone through WhatsApp and look at the preview picture. Previews need the public address.
- [ ] Open the site on a real iPhone.
- [ ] Add the site to Google Search Console and Bing Webmaster Tools: paste their codes in Admin, Google and Bing, submit `/sitemap.xml` in both, and press "Tell Bing about new pages".
- [ ] Check moon-dependent dates (Eid, Ramadan) near the day and enter the announced date in Admin, Festivals.

## Reminders and email

- **Notifications on phones need HTTPS.** They work on `localhost` for development, but not on a plain `http://` address of your computer opened from a phone.
- Copy `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` from a setup run into the server settings, and keep them. New keys disconnect every device.
- iPhone and iPad (iOS 16.4 or later) show notifications only after the site is added to the Home Screen and opened from there. The site explains this.
- For email, set `SMTP_URL` and `MAIL_FROM` from any mail service, and set up SPF, DKIM and DMARC for the domain. Without them, "Email it for me" is not offered.
- At least one server must be running all the time. Hosting that sleeps when idle sends reminders late.

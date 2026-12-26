# UtsavWish

Festival dates and stories, a library of wishes, and greeting cards that every recipient can make their own and pass on.

**Create a greeting, share the link, the recipient puts their name on a copy, and shares again.** Nobody needs an account. The one exception is scheduling a wish for later, which needs a free account.

## Start on your computer

Needs [Node.js](https://nodejs.org) 22.22 or newer. PostgreSQL is not needed for development: a private copy runs inside the project.

```
npm install
npm run setup
npm run dev
```

Open http://localhost:3000. The admin area is at http://localhost:3000/admin. `npm run setup` creates `.env` with random secrets; the administrator's email and first password are the `ADMIN_EMAIL` and `ADMIN_PASSWORD` lines in that file.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Site with live reload, and the development database |
| `npm run db` | Only the development database |
| `npm test` | Unit and API tests, in a separate test database |
| `npm run test:e2e` | Browser tests against a running site (`E2E_URL` chooses which) |
| `npm run typecheck`, `npm run lint` | Code checks |
| `npm run build`, `npm start` | Production build, and running it |
| `npm run db:migrate`, `npm run db:seed` | Apply database changes; load launch content (never overwrites edits) |
| `npm run backup` | Save all data to `backups/`; `npm run backup -- restore <folder>` loads it into an empty database |

## Guides

- [ARCHITECTURE.md](ARCHITECTURE.md): how it is built and why
- [DATABASE.md](DATABASE.md): tables, privacy rules, backups
- [API_DOCUMENTATION.md](API_DOCUMENTATION.md): every address of the API
- [DEPLOYMENT.md](DEPLOYMENT.md): putting it online, and the list to complete before launch
- [docs/ROADMAP.md](docs/ROADMAP.md): what is done and what is limited

## Content and rights

The drawings, melodies and messages were made for this project. Fonts are open source (SIL Open Font License, from Fontsource). Festival texts were written from the sources listed on each festival page. They, and all text that is not English, are marked **Needs review** until an editor confirms them in the admin area.

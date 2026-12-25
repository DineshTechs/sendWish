# Database

PostgreSQL through Prisma. Schema: [apps/server/prisma/schema.prisma](apps/server/prisma/schema.prisma). Ids are UUIDs.

## Tables

| Group | Tables | Notes |
| --- | --- | --- |
| Festivals | `Festival`, `FestivalCategory`, `FestivalDate`, `FestivalRegion`, `FestivalHistory`, `FestivalSource` | `Festival.dateRule` holds the rule, not dates. `FestivalDate` holds verified corrections, which always win. `FestivalHistory` has one row per section (history, origin, traditions and so on) and language |
| Languages | `Language`, `Translation` | `Translation` covers interface text and festival fields, each with a review status. `Language.isIndexed` offers a language to search engines |
| Messages | `Wish`, `WishCategory`, `WishTranslation` | `textHash` is unique, so the same message cannot be added twice |
| Cards | `GreetingTemplate`, `TemplateCategory`, `UploadedMedia` | `design` is JSON checked by `designSchema` in `packages/shared` |
| Greetings | `GreetingLink`, `GreetingView`, `GreetingShare`, `GreetingFavorite`, `Report` | See below |
| People | `User`, `Session`, `Role`, `Permission`, `RolePermission`, `SavedDesign` | Passwords are scrypt hashes; sessions store only a hash of the cookie |
| Site | `ContentPage`, `SiteSetting`, `VisitorDay`, `PageCount`, `AdminActivityLog` | |

## Greetings

`GreetingLink` is one shareable link.

- `token` is 128 random bits and is the public address. `manageTokenHash` protects removal; only the creator receives the matching key.
- `title`, `message` and `design` are a snapshot. Editing or deleting a template or message later does not change cards.
- Forwarding inserts a new row with `parentId`, `rootId` and `depth`. Existing rows change only in status and end date.

## Personal information

| Data | Rule |
| --- | --- |
| Phone number | Saved only when the sender turns on "Show my number". Erased when the greeting ends |
| Network address | Never saved. `creatorHash` is a keyed code that changes daily, used against spam and erased after two days |
| Visitors | Counted only after they agree, as daily totals with a keyed code that changes monthly. Removed after 400 days |
| Views and shares | Daily totals per greeting, nothing about who |
| Photos | Re-encoded, so location and camera details are gone. Deleted when no active greeting uses them |

Expired data is removed once a day by the server itself ([maintenance.ts](apps/server/src/modules/maintenance.ts)).

## Changing the schema

Edit `schema.prisma`, run `npx prisma migrate dev --name what_changed` in `apps/server`, and commit the new folder in `prisma/migrations`. Servers apply it with `npm run db:migrate`.

## Backups

`npm run backup` writes one consistent snapshot of every table, and local uploads, to `backups/<date>/`. A folder without `backup.json` is unfinished. Backups contain personal data: keep them encrypted, off the server, and delete old ones.

To restore: create an empty database, point `DATABASE_URL` at it, run `npm run db:migrate`, then `npm run backup -- restore backups/<date>`. It refuses a database that already has data. For a large site, use `pg_dump` or your provider's snapshots as well.

## Scheduled wishes

- `ScheduledWish`: greeting, sender, time (UTC) with the sender's time zone, and status. `recipientEmail` is erased as soon as the wish is sent, cancelled or has failed.
- `PushDevice`: a browser that agreed to notifications. Deleted when the browser reports that permission is gone.
- `EmailOptOut`: keyed codes of addresses that do not want email. No readable address.

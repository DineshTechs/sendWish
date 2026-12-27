import { Router, type Request, type Response } from 'express';
import { addDays, buildIcs, monthRange, todayIn, weekRange } from '@sendwish/calendar';
import {
  createGreetingSchema, EXPIRY_DAYS, FAVORITE_KINDS, LANGUAGE_CODES, passwordChangeSchema, personalizeSchema, profileSchema, reportSchema, savedDesignSchema, shareEventSchema, signInSchema, signUpSchema, tokenSchema, type Account, type Design,
} from '@sendwish/shared';
import QRCode from 'qrcode';
import { z } from 'zod';
import { config } from '../lib/config';
import { day, db } from '../lib/db';
import { HttpError, notFound, pageOf, parse, str } from '../lib/http';
import { log } from '../lib/log';
import { inTurn } from '../lib/pictures';
import { dailyHash, hashPassword, limit, monthlyHash, verifyPassword } from '../lib/security';
import { endSession, googleFinish, googleStart, requireUser, sendVerification, signIn, signUp, startSession, verifyEmail } from './accounts';
import { admin } from './admin.routes';
import { calendar, festivalDetail, listCategories, listFestivals, loadFestivals, placeFrom, upcoming } from './festivals';
import { countShare, countView, createGreeting, findOpen, forwardGreeting, manageInfo, report, revoke, setExpiry, toView, type Creator } from './greetings';
import { homeData, siteInfo } from './home';
import { renderGreeting, toPdf } from './images';
import { getTemplate, listTemplates, listWishes, randomWish, relatedWishes, templateStyles, wishCategories, wishesByDate } from './library';
import { saveImage, uploadOne } from './media';
import { deviceRoutes, emailRoutes, scheduleRoutes } from './schedule';
import { getSettings } from './site';

export const api = Router();
const langOf = (req: Request) => (LANGUAGE_CODES.includes(str(req.query.lang)) ? str(req.query.lang) : 'en');
const list = (v: unknown, max = 60) => str(v, 4000).split(',').map((s) => s.trim()).filter(Boolean).slice(0, max);
const creator = (req: Request): Creator => ({ hash: dailyHash(req.ip ?? ''), userId: req.user?.id });
const token = (req: Request) => {
  const t = tokenSchema.safeParse(req.params.token);
  if (!t.success) throw notFound('Greeting');
  return t.data;
};
const isoDate = z.iso.date();
/** Public content that is the same for everyone who asks with the same address. */
const share = (res: Response, seconds = 60) => void res.set('cache-control', `public, max-age=${seconds}, stale-while-revalidate=300`);

api.get('/health', async (_req, res) => {
  // A database without tables or content also answers, but the site cannot work with it.
  const ready = Boolean(await db.festival.findFirst({ select: { id: true } }));
  res.status(ready ? 200 : 503).json({ ok: ready });
});
api.get('/site', async (req, res) => void res.json(await siteInfo(langOf(req))));
api.get('/home', async (req, res) => {
  share(res);
  res.json(await homeData(placeFrom(req.query), langOf(req)));
});

// ---------- Festivals and calendar ----------
api.get('/festivals', async (req, res) => {
  share(res);
  res.json({ items: await listFestivals({ place: placeFrom(req.query), lang: langOf(req), category: str(req.query.category) || undefined, kind: str(req.query.kind) || undefined, q: str(req.query.q) || undefined }) });
});
api.get('/festival-categories', async (_req, res) => void res.json({ items: await listCategories() }));
const eventOf = (i: { date: string; endDate: string; confidence: string; festival: { slug: string; name: string; summary: string } }) => ({
  uid: `${i.festival.slug}-${i.date}`, title: i.festival.name, description: `${i.festival.summary}${i.confidence === 'EXPECTED' ? ' The date is expected and depends on the sighting of the moon.' : ''}`, url: `${config.PUBLIC_URL}/festivals/${i.festival.slug}`, start: i.date, end: i.endDate,
});
const reminder = (req: Request) => (req.query.remind === undefined ? undefined : Math.min(30, Math.max(0, Number(req.query.remind) || 0)));
api.get('/festivals/:slug.ics', async (req, res) => {
  const f = await festivalDetail(req.params.slug, placeFrom(req.query), langOf(req));
  const only = str(req.query.date);
  const items = f.upcoming.filter((d) => (only ? d.date === only : d.daysAway >= 0)).map((d) => eventOf({ ...d, festival: f }));
  if (!items.length) throw notFound('Date');
  res.attachment(`${f.slug}.ics`).type('text/calendar').send(buildIcs(items, { name: f.name, reminderDays: reminder(req) }));
});
api.get('/festivals/:slug', async (req, res) => {
  share(res);
  res.json(await festivalDetail(req.params.slug, placeFrom(req.query), langOf(req)));
});

function rangeOf(req: Request): [string, string] {
  const today = todayIn(placeFrom(req.query).tz);
  const range = str(req.query.range);
  if (range === 'today') return [today, today];
  if (range === 'tomorrow') return [addDays(today, 1), addDays(today, 1)];
  if (range === 'week') return weekRange(today);
  const year = Number(req.query.year) || Number(today.slice(0, 4));
  if (!Number.isInteger(year) || year < 1950 || year > 2100) throw new HttpError(400, 'Choose a year between 1950 and 2100', 'invalid');
  if (range === 'month' || req.query.month) {
    const month = Number(req.query.month) || Number(today.slice(5, 7));
    if (!Number.isInteger(month) || month < 1 || month > 12) throw new HttpError(400, 'Choose a month from 1 to 12', 'invalid');
    return monthRange(year, month);
  }
  if (req.query.from || req.query.to) {
    const [from, to] = [parse(isoDate, req.query.from), parse(isoDate, req.query.to)];
    if (from > to || addDays(from, 800) < to || from < '1950' || to > '2101') throw new HttpError(400, 'Choose a range of up to two years', 'invalid');
    return [from, to];
  }
  return [`${year}-01-01`, `${year}-12-31`];
}
const calendarItems = (req: Request) => {
  const [from, to] = rangeOf(req);
  return calendar({ from, to, place: placeFrom(req.query), lang: langOf(req), category: str(req.query.category) || undefined, q: str(req.query.q) || undefined, everywhere: req.query.everywhere === '1' }).then((items) => ({ from, to, items }));
};
api.get('/calendar', async (req, res) => {
  share(res);
  res.json({ today: todayIn(placeFrom(req.query).tz), ...(await calendarItems(req)) });
});
api.get('/calendar.ics', limit(30, 10), async (req, res) => {
  const { items } = await calendarItems(req);
  res.attachment('festivals.ics').type('text/calendar').send(buildIcs(items.map(eventOf), { name: 'Festivals', reminderDays: reminder(req) }));
});
api.get('/calendar/upcoming', async (req, res) => {
  share(res);
  res.json({ items: await upcoming(placeFrom(req.query), langOf(req), Math.min(30, Number(req.query.limit) || 8)) });
});

// ---------- Wishes and templates ----------
const uuids = (v: unknown) => (typeof v === 'string' ? list(v).filter((x) => z.uuid().safeParse(x).success) : undefined);
api.get('/wishes', async (req, res) => {
  const lang = str(req.query.wishLang);
  res.json(await listWishes({ festival: str(req.query.festival) || undefined, lang: lang || undefined, categories: list(req.query.category, 6), q: str(req.query.q) || undefined, sort: str(req.query.sort), ids: uuids(req.query.ids), ...pageOf(req.query, 24), uiLang: langOf(req), place: placeFrom(req.query) }));
});
api.get('/wishes/by-date', async (req, res) => void res.json(await wishesByDate({ ...pageOf(req.query, 8), place: placeFrom(req.query), uiLang: langOf(req) })));
api.get('/wishes/random', async (req, res) => {
  res.set('cache-control', 'no-store');
  const exclude = z.uuid().safeParse(req.query.exclude);
  res.json(await randomWish(str(req.query.festival) || undefined, str(req.query.wishLang) || 'en', exclude.data, langOf(req)));
});
api.get('/wishes/:id/related', async (req, res) => void res.json({ items: await relatedWishes(parse(z.uuid(), req.params.id), langOf(req)) }));
api.post('/wishes/:id/events', limit(60, 10), async (req, res) => {
  const { type } = parse(z.object({ type: z.enum(['copy', 'share']) }), req.body);
  await db.wish.update({ where: { id: parse(z.uuid(), req.params.id) }, data: type === 'copy' ? { copyCount: { increment: 1 } } : { shareCount: { increment: 1 } } });
  res.status(204).end();
});
api.get('/wish-categories', async (_req, res) => void res.json({ items: await wishCategories() }));
api.get('/templates', async (req, res) => {
  const slugs = str(req.query.slugs, 4000);
  res.json(await listTemplates({ festival: str(req.query.festival) || undefined, style: str(req.query.style) || undefined, lang: str(req.query.templateLang) || undefined, slugs: slugs ? list(slugs) : undefined, ...pageOf(req.query, 24), uiLang: langOf(req) }));
});
api.get('/template-styles', async (_req, res) => void res.json({ items: await templateStyles() }));
api.get('/templates/:slug', async (req, res) => void res.json(await getTemplate(req.params.slug, langOf(req))));

// ---------- Greetings ----------
api.post('/media/photos', limit(20, 60, 'You have added many photos. Please try again in an hour.'), async (_req, _res, next) => {
  if (!(await getSettings()).uploads.photos) throw new HttpError(403, 'Photos are turned off', 'forbidden');
  next();
}, uploadOne, async (req, res) => void res.status(201).json(await saveImage(req.file, 'photo', (await getSettings()).uploads.maxMegabytes * 1024 * 1024)));

const makeLimit = limit(30, 10, 'You are creating greetings very quickly. Please wait a few minutes.');
api.post('/greetings', makeLimit, async (req, res) => {
  refuseBots(req);
  res.status(201).json(await createGreeting(parse(createGreetingSchema, req.body), creator(req)));
});
/** People never see this field, so only an automated form filler completes it. */
function refuseBots(req: Request) {
  if (str(req.body?.website)) throw new HttpError(400, 'The greeting could not be created', 'invalid');
}
api.get('/greetings/:token', async (req, res) => {
  res.set('cache-control', 'private, no-store');
  res.json(toView(await findOpen(token(req))));
});
api.post('/greetings/:token/forward', makeLimit, async (req, res) => {
  refuseBots(req);
  res.status(201).json(await forwardGreeting(token(req), parse(personalizeSchema, req.body), creator(req)));
});
const eventLimit = limit(120, 10);
api.post('/greetings/:token/view', eventLimit, async (req, res) => {
  await countView(token(req));
  res.status(204).end();
});
api.post('/greetings/:token/share', eventLimit, async (req, res) => {
  await countShare(token(req), parse(shareEventSchema, req.body).channel);
  res.status(204).end();
});
api.post('/greetings/:token/report', limit(5, 60, 'You have already sent several reports. Thank you, we will look at them.'), async (req, res) => {
  const { reason, details } = parse(reportSchema, req.body);
  await report(token(req), reason, details);
  res.status(204).end();
});
const manageLimit = limit(60, 10);
const key = (req: Request) => req.get('x-manage-token')?.slice(0, 100) ?? '';
api.get('/greetings/:token/manage', manageLimit, async (req, res) => {
  res.set('cache-control', 'private, no-store');
  res.json(await manageInfo(token(req), key(req)));
});
api.patch('/greetings/:token/manage', manageLimit, async (req, res) => {
  const { expiryDays } = parse(z.object({ expiryDays: z.number().refine((n) => (EXPIRY_DAYS as readonly number[]).includes(n), 'Choose 0, 7, 30 or 90 days') }), req.body);
  await setExpiry(token(req), key(req), expiryDays);
  res.json(await manageInfo(token(req), key(req)));
});
api.delete('/greetings/:token/manage', manageLimit, async (req, res) => {
  await revoke(token(req), key(req));
  res.status(204).end();
});
const imageLimit = limit(60, 10);
const fileName = (title: string) => `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'greeting'}`;
api.get('/greetings/:token/card.png', imageLimit, async (req, res) => {
  const g = toView(await findOpen(token(req)));
  res.set('cache-control', 'private, no-store').attachment(`${fileName(g.title)}.png`).send(await inTurn(() => renderGreeting(g, 'card')));
});
api.get('/greetings/:token/card.pdf', imageLimit, async (req, res) => {
  const g = toView(await findOpen(token(req)));
  res.set('cache-control', 'private, no-store').attachment(`${fileName(g.title)}.pdf`).send(await inTurn(async () => toPdf(await renderGreeting(g, 'card'), g.title)));
});
api.get('/greetings/:token/qr.svg', imageLimit, async (req, res) => {
  const g = await findOpen(token(req));
  res.type('image/svg+xml').set('cache-control', 'private, max-age=3600').send(await QRCode.toString(`${config.PUBLIC_URL}/g/${g.token}`, { type: 'svg', margin: 2, errorCorrectionLevel: 'M' }));
});

// ---------- Search, pages, visits ----------
api.get('/search', async (req, res) => {
  const q = str(req.query.q);
  const lang = langOf(req);
  if (q.length < 2) return void res.json({ q, festivals: [], wishes: { items: [], total: 0 }, templates: { items: [], total: 0 }, pages: [] });
  const festivals = (await listFestivals({ place: placeFrom(req.query), lang, q })).slice(0, 12);
  const [wishes, templates, pages] = await Promise.all([
    listWishes({ q, skip: 0, take: 6, page: 1, uiLang: lang }),
    festivals[0] ? listTemplates({ festival: festivals[0].slug, skip: 0, take: 6, page: 1, uiLang: lang }) : { items: [], total: 0 },
    db.contentPage.findMany({ where: { isPublished: true, OR: [{ title: { contains: q, mode: 'insensitive' } }, { summary: { contains: q, mode: 'insensitive' } }] }, select: { slug: true, title: true, summary: true, type: true }, take: 6 }),
  ]);
  res.json({ q, festivals, wishes, templates, pages });
});
api.get('/articles', async (_req, res) => void res.json({ items: await db.contentPage.findMany({ where: { type: 'ARTICLE', isPublished: true }, orderBy: { createdAt: 'desc' }, select: { slug: true, title: true, summary: true } }) }));
const GOOGLE_NOTE = `

## Google Analytics

If you agree, Google Analytics counts your visit. Google then receives the address of each public page you open, the kind of device and browser you use, your approximate region, and the site you came from. It stores cookies whose names begin with _ga. We have turned off its advertising features.

It does not run on greeting pages, the page where you share a greeting, account pages or search results. Names, messages, phone numbers, search words and greeting links are not sent to Google.

If you say no, nothing is loaded from Google Analytics. To change your answer, use "Statistics choice" at the bottom of any page. That also removes these cookies.`;
api.get('/pages/:slug', async (req, res) => {
  const p = await db.contentPage.findFirst({ where: { slug: req.params.slug, isPublished: true }, select: { slug: true, type: true, title: true, summary: true, body: true, seoTitle: true, seoDescription: true, updatedAt: true } });
  if (!p) throw notFound();
  // Said on the page itself, whatever text an editor wrote, for as long as it is true.
  if (p.slug === 'privacy' && (await getSettings()).seo.googleAnalytics) p.body += GOOGLE_NOTE;
  res.json(p);
});
/** Finds what an address such as /birthday-wishes or /privacy belongs to. */
api.get('/resolve', async (req, res) => {
  const path = str(req.query.path, 120);
  const f = (await loadFestivals()).find((x) => x.wishesPath === path);
  if (f) return void res.json({ type: 'wishes', slug: f.slug });
  const p = await db.contentPage.findFirst({ where: { slug: path.slice(1), type: 'STATIC', isPublished: true }, select: { slug: true } });
  if (!p) throw notFound();
  res.json({ type: 'page', slug: p.slug });
});
/** Sent only by visitors who accepted statistics. */
api.post('/analytics/visit', eventLimit, async (req, res) => {
  const { visitor, path, lang } = parse(z.object({ visitor: z.uuid(), path: z.string().max(120).regex(/^\/[a-z0-9/_-]*$/i), lang: z.enum(LANGUAGE_CODES as [string, ...string[]]) }), req.body);
  // Personal greeting addresses are never recorded.
  const page = /^\/(g|manage)\//.test(path) ? '/g' : path;
  const v = monthlyHash(visitor);
  await db.visitorDay.createMany({ data: [{ day: day(), visitor: v, lang }], skipDuplicates: true });
  await db.pageCount.upsert({ where: { day_path: { day: day(), path: page } }, create: { day: day(), path: page, count: 1 }, update: { count: { increment: 1 } } });
  res.status(204).end();
});

// ---------- Accounts ----------
const authLimit = limit(20, 15, 'Too many attempts. Please wait 15 minutes.', true);
const account = async (id: string): Promise<Account> => {
  const u = await db.user.findUniqueOrThrow({ where: { id }, include: { role: { include: { permissions: true } } } });
  return { id: u.id, name: u.name, email: u.email, role: u.role?.key ?? null, permissions: u.role?.permissions.map((p) => p.permissionKey) ?? [], senderName: u.senderName, senderPhone: u.senderPhone, hasPassword: Boolean(u.passwordHash), emailVerified: Boolean(u.emailVerifiedAt) };
};
api.post('/auth/signup', authLimit, async (req, res) => {
  refuseBots(req);
  const u = await signUp(parse(signUpSchema, req.body));
  await startSession(res, u.id);
  sendVerification(u.id).catch((err) => log.error({ err }, 'Confirmation email was not sent'));
  res.status(201).json(await account(u.id));
});
api.post('/auth/signin', authLimit, async (req, res) => {
  const u = await signIn(parse(signInSchema, req.body));
  await startSession(res, u.id);
  res.json(await account(u.id));
});
api.post('/auth/signout', async (req, res) => {
  await endSession(req, res);
  res.status(204).end();
});
api.get('/auth/me', async (req, res) => {
  res.set('cache-control', 'private, no-store');
  res.json({ user: req.user ? await account(req.user.id) : null });
});
api.get('/auth/google', authLimit, (req, res) => googleStart(res, req.query.next));
api.get('/auth/verify', authLimit, async (req, res) => res.redirect(`/account?email=${(await verifyEmail(req.query)) ? 'confirmed' : 'expired'}`));
api.use('/email', emailRoutes);
api.get('/auth/google/callback', authLimit, googleFinish);

const me = Router();
me.use(requireUser);
me.use((_req, res, next) => {
  res.set('cache-control', 'private, no-store');
  next();
});
me.put('/', async (req, res) => {
  const d = parse(profileSchema, req.body);
  await db.user.update({ where: { id: req.user!.id }, data: { name: d.name, senderName: d.senderName ?? null, senderPhone: d.senderPhone ?? null } });
  res.json(await account(req.user!.id));
});
me.post('/password', authLimit, async (req, res) => {
  const d = parse(passwordChangeSchema, req.body);
  const u = await db.user.findUniqueOrThrow({ where: { id: req.user!.id } });
  if (u.passwordHash && !(await verifyPassword(d.current, u.passwordHash))) throw new HttpError(400, 'The current password is not right', 'invalid', { current: 'Not right' });
  await db.user.update({ where: { id: u.id }, data: { passwordHash: await hashPassword(d.password) } });
  await db.session.deleteMany({ where: { userId: u.id } });
  await startSession(res, u.id);
  res.status(204).end();
});
/** Deletes the account. Greetings stay online unless the person asks to remove them too. */
me.delete('/', async (req, res) => {
  if (req.user!.role) throw new HttpError(400, 'Staff accounts are removed by a Super Admin', 'invalid');
  const id = req.user!.id;
  await db.$transaction([
    ...(req.query.greetings === '1' ? [db.greetingLink.updateMany({ where: { userId: id, status: 'ACTIVE' }, data: { status: 'REVOKED', senderPhone: null } })] : []),
    db.user.delete({ where: { id } }),
  ]);
  await endSession(req, res);
  res.status(204).end();
});
me.get('/greetings', async (req, res) => {
  const { skip, take, page } = pageOf(req.query, 24);
  const where = { userId: req.user!.id };
  const [rows, total] = await Promise.all([db.greetingLink.findMany({ where, skip, take, orderBy: { createdAt: 'desc' }, include: { festival: { select: { name: true } }, views: { select: { count: true } } } }), db.greetingLink.count({ where })]);
  res.json({ items: rows.map((g) => ({ token: g.token, title: g.title, festival: g.festival.name, recipientName: g.recipientName, senderName: g.senderName, status: g.status === 'ACTIVE' && g.expiresAt && g.expiresAt < new Date() ? 'EXPIRED' : g.status, createdAt: g.createdAt, expiresAt: g.expiresAt, views: g.views.reduce((n, v) => n + v.count, 0), design: g.design as unknown as Design, forwarded: Boolean(g.parentId) })), total, page, pages: Math.max(1, Math.ceil(total / take)) });
});
me.delete('/greetings/:token', async (req, res) => {
  const { count } = await db.greetingLink.updateMany({ where: { token: token(req), userId: req.user!.id, status: 'ACTIVE' }, data: { status: 'REVOKED', senderPhone: null } });
  if (!count) throw notFound('Greeting');
  res.status(204).end();
});
me.post('/verify-email', limit(5, 60, 'We have sent several messages already. Please look in your spam folder.', true), async (req, res) => {
  await sendVerification(req.user!.id);
  res.status(204).end();
});
me.use('/schedules', scheduleRoutes);
me.use('/devices', deviceRoutes);
me.get('/favorites', async (req, res) => {
  const rows = await db.greetingFavorite.findMany({ where: { userId: req.user!.id }, include: { template: { select: { slug: true } }, greeting: { select: { token: true } } }, orderBy: { createdAt: 'desc' }, take: 500 });
  res.json({ wishes: rows.flatMap((r) => r.wishId ?? []), templates: rows.flatMap((r) => r.template?.slug ?? []), greetings: rows.flatMap((r) => r.greeting?.token ?? []) });
});
async function favoriteTarget(req: Request) {
  const kind = parse(z.enum(FAVORITE_KINDS), req.params.kind);
  const ref = str(req.params.ref, 100);
  if (kind === 'wish') return { wishId: (await db.wish.findUnique({ where: { id: parse(z.uuid(), ref) }, select: { id: true } }))?.id };
  if (kind === 'template') return { templateId: (await db.greetingTemplate.findUnique({ where: { slug: ref }, select: { id: true } }))?.id };
  return { greetingId: (await db.greetingLink.findUnique({ where: { token: ref }, select: { id: true } }))?.id };
}
me.put('/favorites/:kind/:ref', async (req, res) => {
  const target = await favoriteTarget(req);
  if (!Object.values(target)[0]) throw notFound('Entry');
  await db.greetingFavorite.createMany({ data: [{ userId: req.user!.id, ...target }], skipDuplicates: true });
  res.status(204).end();
});
me.delete('/favorites/:kind/:ref', async (req, res) => {
  const target = await favoriteTarget(req);
  if (Object.values(target)[0]) await db.greetingFavorite.deleteMany({ where: { userId: req.user!.id, ...target } });
  res.status(204).end();
});
me.get('/designs', async (req, res) => {
  const rows = await db.savedDesign.findMany({ where: { userId: req.user!.id }, orderBy: { createdAt: 'desc' } });
  res.json({ items: rows.map((d) => ({ id: d.id, name: d.name, festival: d.festivalSlug, title: d.title, message: d.message, lang: d.lang, design: d.design, createdAt: d.createdAt })) });
});
me.post('/designs', async (req, res) => {
  const { festival, ...d } = parse(savedDesignSchema, req.body);
  if ((await db.savedDesign.count({ where: { userId: req.user!.id } })) >= 50) throw new HttpError(400, 'You can keep up to 50 designs. Remove one first.', 'invalid');
  const row = await db.savedDesign.create({ data: { ...d, festivalSlug: festival, userId: req.user!.id } });
  res.status(201).json({ id: row.id });
});
me.delete('/designs/:id', async (req, res) => {
  await db.savedDesign.deleteMany({ where: { id: parse(z.uuid(), req.params.id), userId: req.user!.id } });
  res.status(204).end();
});
api.use('/me', me);

api.use('/admin', (_req, res, next) => {
  res.set('cache-control', 'private, no-store');
  next();
}, limit(600, 10), admin);
api.use(() => {
  throw notFound('Address');
});

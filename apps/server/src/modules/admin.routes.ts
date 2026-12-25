import { Router, type Request } from 'express';
import { computeDates } from '@sendwish/calendar';
import { LANGUAGE_CODES, signUpSchema } from '@sendwish/shared';
import { z } from 'zod';
import { clearCache } from '../lib/cache';
import { db, isoDay, Prisma } from '../lib/db';
import { HttpError, notFound, pageOf, parse, str } from '../lib/http';
import { hashPassword, limit } from '../lib/security';
import { storage } from '../lib/storage';
import { requirePermission as may } from './accounts';
import { dashboard } from './analytics';
import { importWishes, pageInput, parseCsv, ruleSchema, saveFestival, templateData, toCsv, wishData } from './import';
import { checkLinks } from './maintenance';
import { saveImage, uploadOne } from './media';
import { seoOverview, tellBing } from './seo';
import { getSettings, saveSettings, seoSchema, settingsSchema } from './site';

export const admin = Router();
const id = (req: Request) => parse(z.uuid(), req.params.id);

async function audit(req: Request, action: string, entityType: string, entityId?: string, details?: Prisma.InputJsonValue) {
  await db.adminActivityLog.create({ data: { userId: req.user!.id, action, entityType, entityId, details } });
  clearCache();
}

admin.get('/dashboard', may('analytics.view'), async (req, res) => void res.json(await dashboard(Math.min(90, Math.max(7, Number(req.query.days) || 30)))));

// ---------- Festivals ----------
admin.get('/festivals', may('festivals.view'), async (req, res) => {
  const q = str(req.query.q);
  const { skip, take, page } = pageOf(req.query, 30);
  const where: Prisma.FestivalWhereInput = { ...(q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { slug: { contains: q.toLowerCase() } }] } : {}), ...(str(req.query.status) ? { reviewStatus: parse(z.enum(['DRAFT', 'NEEDS_REVIEW', 'REVIEWED']), req.query.status) } : {}) };
  const [items, total] = await Promise.all([db.festival.findMany({ where, skip, take, orderBy: [{ importance: 'desc' }, { name: 'asc' }], select: { id: true, slug: true, name: true, kind: true, isPublished: true, isMajor: true, reviewStatus: true, category: { select: { name: true } }, _count: { select: { wishes: true, templates: true, sources: true, greetings: true } } } }), db.festival.count({ where })]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / take)) });
});
/** Short list for menus, unpublished entries included. */
admin.get('/festival-options', may('festivals.view'), async (_req, res) => void res.json({ items: await db.festival.findMany({ select: { slug: true, name: true, greeting: true, scene: true, palette: true }, orderBy: { name: 'asc' } }) }));
async function exportFestival(where: { id: string } | { slug: string }) {
  const f = await db.festival.findUnique({ where, include: { category: true, categories: true, info: true, sources: true, regions: true, dates: { orderBy: { date: 'asc' } }, image: true } });
  if (!f) throw notFound('Festival');
  const translations = await db.translation.findMany({ where: { entityType: 'festival', entityId: f.id } });
  return {
    id: f.id, slug: f.slug, name: f.name, altNames: f.altNames, kind: f.kind, category: f.category.slug, categories: f.categories.map((c) => c.slug), tradition: f.tradition, countries: f.countries, greeting: f.greeting, summary: f.summary, description: f.description,
    calendarSystem: f.calendarSystem, dateRule: f.dateRule, dateMethod: f.dateMethod, durationDays: f.durationDays, languages: f.languages, scene: f.scene, palette: f.palette, wishesPath: f.wishesPath, importance: f.importance, isMajor: f.isMajor, isPublished: f.isPublished, reviewStatus: f.reviewStatus,
    imageId: f.imageId, imageUrl: f.image ? storage.url(f.image.key) : null, seoTitle: f.seoTitle, seoDescription: f.seoDescription,
    sections: f.info.map((i) => ({ section: i.section, lang: i.lang, body: i.body })), sources: f.sources.map((s) => ({ title: s.title, publisher: s.publisher, url: s.url })), sourceStatus: f.sources.map((s) => ({ url: s.url, status: s.lastStatus, checked: s.lastChecked })),
    regions: f.regions.map((r) => ({ country: r.country, state: r.state, localName: r.localName, note: r.note, dateOffset: r.dateOffset })),
    dates: f.dates.map((d) => ({ date: isoDay(d.date), endDate: d.endDate && isoDay(d.endDate), region: d.region, source: d.source, sourceUrl: d.sourceUrl, note: d.note })), translations: translations.map((t) => ({ lang: t.lang, field: t.field, value: t.value, status: t.status })),
  };
}
admin.get('/festivals/export', may('festivals.view'), async (_req, res) => {
  const slugs = await db.festival.findMany({ select: { slug: true }, orderBy: { slug: 'asc' } });
  const festivals = [];
  for (const s of slugs) festivals.push(await exportFestival(s));
  res.attachment('sendwish-festivals.json').json({ festivals });
});
admin.post('/festivals/import', may('festivals.edit'), async (req, res) => {
  const { festivals } = parse(z.object({ festivals: z.array(z.unknown()).min(1).max(300) }), req.body);
  const report = { saved: 0, errors: [] as { row: number; message: string }[] };
  for (const [i, f] of festivals.entries()) {
    try {
      await saveFestival(f, { by: req.user!.name });
      report.saved++;
    } catch (e: any) {
      report.errors.push({ row: i + 1, message: e instanceof z.ZodError ? e.issues.map((x) => `${x.path.join('.')}: ${x.message}`).join('; ') : 'Could not be saved' });
    }
  }
  await audit(req, 'import', 'festival', undefined, { saved: report.saved, errors: report.errors.length });
  res.json(report);
});
/** Shows what a rule produces before it is saved. */
admin.post('/festivals/preview-dates', may('festivals.view'), (req, res) => {
  const rule = parse(ruleSchema, req.body?.rule);
  const year = new Date().getFullYear();
  res.json({ dates: Array.from({ length: 6 }, (_, i) => computeDates(rule, year + i)).flat() });
});
admin.get('/festivals/:id', may('festivals.view'), async (req, res) => void res.json(await exportFestival({ id: id(req) })));
admin.post('/festivals', may('festivals.edit'), async (req, res) => {
  if (await db.festival.findUnique({ where: { slug: str(req.body?.slug) } })) throw new HttpError(409, 'This address is already used', 'conflict', { slug: 'Already used' });
  const f = await saveFestival(req.body, { by: req.user!.name });
  await audit(req, 'create', 'festival', f.id, { name: f.name });
  res.status(201).json({ id: f.id });
});
admin.put('/festivals/:id', may('festivals.edit'), async (req, res) => {
  if (!(await db.festival.findUnique({ where: { id: id(req) } }))) throw notFound('Festival');
  const f = await saveFestival(req.body, { id: id(req), by: req.user!.name });
  await audit(req, 'update', 'festival', f.id, { name: f.name });
  res.json({ id: f.id });
});
admin.delete('/festivals/:id', may('festivals.delete'), async (req, res) => {
  const f = await db.festival.findUnique({ where: { id: id(req) }, include: { _count: { select: { greetings: true } } } });
  if (!f) throw notFound('Festival');
  if (f._count.greetings) throw new HttpError(409, `${f._count.greetings} greetings use this festival. Unpublish it instead, so their links keep working.`, 'in_use');
  await db.$transaction([db.translation.deleteMany({ where: { entityType: 'festival', entityId: f.id } }), db.festival.delete({ where: { id: f.id } })]);
  await audit(req, 'delete', 'festival', f.id, { name: f.name });
  res.status(204).end();
});
admin.get('/festival-categories', may('festivals.view'), async (_req, res) => void res.json({ items: await db.festivalCategory.findMany({ orderBy: { sortOrder: 'asc' }, include: { _count: { select: { festivals: true } } } }) }));
const categoryInput = z.object({ slug: z.string().regex(/^[a-z0-9-]{2,60}$/), name: z.string().trim().min(1).max(80), description: z.string().trim().max(400).default(''), sortOrder: z.number().int().min(0).max(1000).default(0) });
admin.post('/festival-categories', may('festivals.edit'), async (req, res) => {
  const c = await db.festivalCategory.create({ data: parse(categoryInput, req.body) });
  await audit(req, 'create', 'festival category', c.id, { name: c.name });
  res.status(201).json(c);
});
admin.put('/festival-categories/:id', may('festivals.edit'), async (req, res) => {
  const c = await db.festivalCategory.update({ where: { id: id(req) }, data: parse(categoryInput, req.body) });
  await audit(req, 'update', 'festival category', c.id, { name: c.name });
  res.json(c);
});
admin.delete('/festival-categories/:id', may('festivals.delete'), async (req, res) => {
  const c = await db.festivalCategory.delete({ where: { id: id(req) } });
  await audit(req, 'delete', 'festival category', c.id, { name: c.name });
  res.status(204).end();
});
admin.get('/broken-links', may('festivals.view'), async (_req, res) => {
  const rows = await db.festivalSource.findMany({ where: { lastStatus: { notIn: [200] } }, include: { festival: { select: { id: true, name: true } } }, orderBy: { lastChecked: 'desc' }, take: 200 });
  const [checked, total] = await Promise.all([db.festivalSource.count({ where: { lastChecked: { not: null } } }), db.festivalSource.count()]);
  res.json({ items: rows.map((r) => ({ id: r.id, title: r.title, url: r.url, status: r.lastStatus, checked: r.lastChecked, festival: r.festival })), checked, total });
});
admin.post('/broken-links/check', may('festivals.edit'), limit(6, 10), async (_req, res) => void res.json(await checkLinks(40)));

// ---------- Wishes ----------
const wishRow = (w: Prisma.WishGetPayload<{ include: { festival: true; categories: true } }>) => ({ id: w.id, festival: w.festival.slug, festivalName: w.festival.name, lang: w.lang, text: w.text, categories: w.categories.map((c) => c.slug), isFeatured: w.isFeatured, isPublished: w.isPublished, reviewStatus: w.reviewStatus, copyCount: w.copyCount, shareCount: w.shareCount, useCount: w.useCount });
admin.get('/wishes', may('wishes.edit'), async (req, res) => {
  const { skip, take, page } = pageOf(req.query, 30);
  const [q, festival, lang, status] = [str(req.query.q), str(req.query.festival), str(req.query.lang), str(req.query.status)];
  const where: Prisma.WishWhereInput = { ...(q ? { text: { contains: q, mode: 'insensitive' } } : {}), ...(festival ? { festival: { slug: festival } } : {}), ...(lang ? { lang } : {}), ...(status ? { reviewStatus: parse(z.enum(['DRAFT', 'NEEDS_REVIEW', 'REVIEWED']), status) } : {}), ...(req.query.featured === '1' ? { isFeatured: true } : {}) };
  const [rows, total] = await Promise.all([db.wish.findMany({ where, skip, take, include: { festival: true, categories: true }, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }] }), db.wish.count({ where })]);
  res.json({ items: rows.map(wishRow), total, page, pages: Math.max(1, Math.ceil(total / take)) });
});
admin.get('/wishes/export', may('wishes.edit'), async (_req, res) => {
  const rows = await db.wish.findMany({ include: { festival: true, categories: true }, orderBy: [{ festivalId: 'asc' }, { createdAt: 'asc' }] });
  res.attachment('sendwish-wishes.csv').type('text/csv').send(toCsv(rows.map((w) => ({ festival: w.festival.slug, lang: w.lang, text: w.text, categories: w.categories.map((c) => c.slug).join(' '), featured: w.isFeatured ? 'yes' : 'no', published: w.isPublished ? 'yes' : 'no', review: w.reviewStatus }))));
});
admin.post('/wishes/import', may('wishes.edit'), async (req, res) => {
  const { csv, items } = parse(z.object({ csv: z.string().max(4_000_000).optional(), items: z.array(z.unknown()).max(5000).optional() }), req.body);
  const rows = items ?? parseCsv(csv ?? '').map((r) => ({ festival: r.festival, lang: r.lang || 'en', text: r.text, categories: (r.categories ?? '').split(/[\s;|]+/).filter(Boolean), isFeatured: /^(yes|true|1)$/i.test(r.featured ?? ''), isPublished: !/^(no|false|0)$/i.test(r.published ?? ''), reviewStatus: r.review || 'NEEDS_REVIEW' }));
  if (!rows.length || rows.length > 5000) throw new HttpError(400, 'Send between 1 and 5000 rows', 'invalid');
  const report = await importWishes(rows);
  await audit(req, 'import', 'wish', undefined, { added: report.added, duplicates: report.duplicates, errors: report.errors.length });
  res.json(report);
});
const refuseDuplicate = async (textHash: string, own?: string) => {
  const same = await db.wish.findUnique({ where: { textHash }, include: { festival: true } });
  if (same && same.id !== own) throw new HttpError(409, `This message already exists under ${same.festival.name}`, 'conflict', { text: 'Already in the library' });
};
admin.post('/wishes', may('wishes.edit'), async (req, res) => {
  const { categories, ...data } = await wishData(req.body);
  await refuseDuplicate(data.textHash);
  const w = await db.wish.create({ data: { ...data, categories: { connect: categories } } });
  await audit(req, 'create', 'wish', w.id);
  res.status(201).json({ id: w.id });
});
admin.put('/wishes/:id', may('wishes.edit'), async (req, res) => {
  const { categories, ...data } = await wishData(req.body);
  await refuseDuplicate(data.textHash, id(req));
  const w = await db.wish.update({ where: { id: id(req) }, data: { ...data, categories: { set: categories } } });
  await audit(req, 'update', 'wish', w.id);
  res.json({ id: w.id });
});
admin.delete('/wishes/:id', may('wishes.edit'), async (req, res) => {
  await db.wish.delete({ where: { id: id(req) } });
  await audit(req, 'delete', 'wish', id(req));
  res.status(204).end();
});

// ---------- Templates ----------
admin.get('/templates', may('templates.edit'), async (req, res) => {
  const { skip, take, page } = pageOf(req.query, 24);
  const [q, festival, style] = [str(req.query.q), str(req.query.festival), str(req.query.style)];
  const where: Prisma.GreetingTemplateWhereInput = { ...(q ? { name: { contains: q, mode: 'insensitive' } } : {}), ...(festival ? { festival: { slug: festival } } : {}), ...(style ? { category: { slug: style } } : {}) };
  const [rows, total] = await Promise.all([db.greetingTemplate.findMany({ where, skip, take, include: { festival: true, category: true, background: true }, orderBy: [{ updatedAt: 'desc' }, { slug: 'asc' }] }), db.greetingTemplate.count({ where })]);
  res.json({ items: rows.map((t) => ({ id: t.id, slug: t.slug, name: t.name, type: t.type, festival: t.festival?.slug ?? null, festivalName: t.festival?.name ?? 'Any occasion', greeting: t.festival?.greeting ?? 'Best wishes', style: t.category.slug, design: t.design, languages: t.languages, backgroundId: t.backgroundId, backgroundUrl: t.background ? storage.url(t.background.key) : null, isActive: t.isActive, isFeatured: t.isFeatured, sortOrder: t.sortOrder, useCount: t.useCount })), total, page, pages: Math.max(1, Math.ceil(total / take)) });
});
admin.post('/templates', may('templates.edit'), async (req, res) => {
  const t = await db.greetingTemplate.create({ data: await templateData(req.body) });
  await audit(req, 'create', 'template', t.id, { name: t.name });
  res.status(201).json({ id: t.id });
});
admin.put('/templates/:id', may('templates.edit'), async (req, res) => {
  const t = await db.greetingTemplate.update({ where: { id: id(req) }, data: await templateData(req.body) });
  await audit(req, 'update', 'template', t.id, { name: t.name });
  res.json({ id: t.id });
});
admin.delete('/templates/:id', may('templates.edit'), async (req, res) => {
  // Greetings hold their own copy of the design, so their links are not affected.
  const t = await db.greetingTemplate.delete({ where: { id: id(req) } });
  await audit(req, 'delete', 'template', t.id, { name: t.name });
  res.status(204).end();
});
admin.post('/media/:kind', may('templates.edit'), uploadOne, async (req, res) => {
  const kind = parse(z.enum(['background', 'festival']), req.params.kind);
  const media = await saveImage(req.file, kind);
  await audit(req, 'upload', kind, media.id);
  res.status(201).json(media);
});

// ---------- Pages, settings, languages ----------
admin.get('/pages', may('content.edit'), async (_req, res) => void res.json({ items: await db.contentPage.findMany({ orderBy: [{ type: 'asc' }, { title: 'asc' }] }) }));
admin.post('/pages', may('content.edit'), async (req, res) => {
  const p = await db.contentPage.create({ data: parse(pageInput, req.body) });
  await audit(req, 'create', 'page', p.id, { title: p.title });
  res.status(201).json({ id: p.id });
});
admin.put('/pages/:id', may('content.edit'), async (req, res) => {
  const p = await db.contentPage.update({ where: { id: id(req) }, data: parse(pageInput, req.body) });
  await audit(req, 'update', 'page', p.id, { title: p.title });
  res.json({ id: p.id });
});
admin.delete('/pages/:id', may('content.edit'), async (req, res) => {
  const p = await db.contentPage.delete({ where: { id: id(req) } });
  await audit(req, 'delete', 'page', p.id, { title: p.title });
  res.status(204).end();
});
admin.get('/settings', may('content.edit'), async (_req, res) => void res.json(await getSettings()));
admin.put('/settings', may('settings.edit'), async (req, res) => {
  // The search engine settings have their own page, so an old copy of them is not saved from here.
  await saveSettings({ ...parse(settingsSchema, req.body), seo: (await getSettings()).seo });
  await audit(req, 'update', 'settings');
  res.json(await getSettings());
});
admin.get('/seo', may('settings.edit'), async (_req, res) => void res.json(await seoOverview()));
admin.put('/seo', may('settings.edit'), async (req, res) => {
  const seo = parse(seoSchema, req.body);
  await saveSettings({ ...(await getSettings()), seo });
  await audit(req, 'update', 'search engine settings');
  res.json(await seoOverview());
});
admin.post('/seo/indexnow', may('settings.edit'), limit(3, 10, 'Bing was told a moment ago. Please wait a few minutes.', true), async (req, res) => {
  const sent = await tellBing();
  await audit(req, 'send', 'pages to Bing', undefined, { sent });
  res.json({ sent });
});
/** Homepage order and banner, for people who manage content but not the whole site. */
admin.put('/homepage', may('content.edit'), async (req, res) => {
  const { home, banner } = parse(settingsSchema.pick({ home: true, banner: true }), req.body);
  await saveSettings({ ...(await getSettings()), home, banner });
  await audit(req, 'update', 'homepage');
  res.json(await getSettings());
});
admin.get('/languages', may('content.edit'), async (_req, res) => {
  const [items, pending] = await Promise.all([db.language.findMany({ orderBy: { sortOrder: 'asc' } }), db.translation.groupBy({ by: ['lang'], where: { status: { not: 'REVIEWED' } }, _count: true })]);
  res.json({ items: items.map((l) => ({ ...l, pending: pending.find((p) => p.lang === l.code)?._count ?? 0 })) });
});
admin.put('/languages/:code', may('settings.edit'), async (req, res) => {
  const data = parse(z.object({ isEnabled: z.boolean(), isReviewed: z.boolean(), isIndexed: z.boolean() }), req.body);
  const code = str(req.params.code, 5);
  if (code === 'en' && !data.isEnabled) throw new HttpError(400, 'English is the fallback language and stays on', 'invalid');
  await db.language.update({ where: { code }, data });
  await audit(req, 'update', 'language', code, data);
  res.json({ ok: true });
});
admin.get('/translations', may('content.edit'), async (req, res) => {
  const { skip, take, page } = pageOf(req.query, 40);
  const where: Prisma.TranslationWhereInput = { ...(str(req.query.lang) ? { lang: str(req.query.lang) } : {}), ...(req.query.pending === '1' ? { status: { not: 'REVIEWED' } } : {}) };
  const [rows, total, festivals] = await Promise.all([db.translation.findMany({ where, skip, take, orderBy: [{ lang: 'asc' }, { entityType: 'asc' }, { id: 'asc' }] }), db.translation.count({ where }), db.festival.findMany({ select: { id: true, name: true, greeting: true, summary: true, description: true, dateMethod: true } })]);
  const byId = new Map(festivals.map((f) => [f.id, f]));
  res.json({ items: rows.map((r) => ({ id: r.id, lang: r.lang, type: r.entityType, field: r.field, value: r.value, status: r.status, original: r.entityType === 'festival' ? (byId.get(r.entityId)?.[r.field as 'name'] ?? '') : r.field })), total, page, pages: Math.max(1, Math.ceil(total / take)) });
});
admin.put('/translations/:id', may('content.edit'), async (req, res) => {
  const data = parse(z.object({ value: z.string().trim().min(1).max(5000), status: z.enum(['DRAFT', 'NEEDS_REVIEW', 'REVIEWED']) }), req.body);
  await db.translation.update({ where: { id: id(req) }, data });
  await audit(req, 'update', 'translation', id(req), { status: data.status });
  res.json({ ok: true });
});
/** Changes one interface text for a language. */
admin.post('/translations/ui', may('content.edit'), async (req, res) => {
  const d = parse(z.object({ lang: z.enum(LANGUAGE_CODES as [string, ...string[]]), field: z.string().regex(/^[a-z]+\.[A-Za-z]+$/), value: z.string().trim().min(1).max(500) }), req.body);
  await db.translation.upsert({ where: { entityType_entityId_field_lang: { entityType: 'ui', entityId: 'ui', field: d.field, lang: d.lang } }, create: { ...d, entityType: 'ui', entityId: 'ui', status: 'REVIEWED' }, update: { value: d.value, status: 'REVIEWED' } });
  await audit(req, 'update', 'interface text', d.field, { lang: d.lang });
  res.json({ ok: true });
});

// ---------- Moderation ----------
admin.get('/reports', may('reports.manage'), async (req, res) => {
  const { skip, take, page } = pageOf(req.query, 20);
  const where = { status: parse(z.enum(['OPEN', 'RESOLVED', 'DISMISSED']).default('OPEN'), str(req.query.status) || undefined) };
  const [rows, total] = await Promise.all([db.report.findMany({ where, skip, take, orderBy: { createdAt: 'desc' }, include: { greeting: { select: { id: true, token: true, title: true, message: true, senderName: true, recipientName: true, status: true, createdAt: true, userId: true } } } }), db.report.count({ where })]);
  res.json({ items: rows, total, page, pages: Math.max(1, Math.ceil(total / take)) });
});
admin.post('/reports/:id', may('reports.manage'), async (req, res) => {
  const { action } = parse(z.object({ action: z.enum(['block', 'blockChain', 'dismiss', 'restore']) }), req.body);
  const r = await db.report.findUnique({ where: { id: id(req) }, include: { greeting: true } });
  if (!r) throw notFound('Report');
  const g = r.greeting;
  const chain: Prisma.GreetingLinkWhereInput = action === 'blockChain' ? { OR: [{ id: g.rootId ?? g.id }, { rootId: g.rootId ?? g.id }] } : { id: g.id };
  if (action === 'block' || action === 'blockChain') await db.greetingLink.updateMany({ where: { ...chain, status: 'ACTIVE' }, data: { status: 'BLOCKED' } });
  if (action === 'restore') await db.greetingLink.updateMany({ where: { id: g.id, status: 'BLOCKED' }, data: { status: 'ACTIVE' } });
  await db.report.updateMany({ where: { greetingId: g.id, status: 'OPEN' }, data: { status: action === 'dismiss' || action === 'restore' ? 'DISMISSED' : 'RESOLVED', resolvedAt: new Date(), resolvedBy: req.user!.name } });
  await audit(req, action, 'greeting', g.id, { report: r.id, reason: r.reason });
  res.json({ ok: true });
});

// ---------- People ----------
admin.get('/users', may('users.manage'), async (req, res) => {
  const { skip, take, page } = pageOf(req.query, 30);
  const q = str(req.query.q);
  const where: Prisma.UserWhereInput = { ...(q ? { OR: [{ email: { contains: q, mode: 'insensitive' } }, { name: { contains: q, mode: 'insensitive' } }] } : {}), ...(req.query.staff === '1' ? { roleId: { not: null } } : {}) };
  const [rows, total] = await Promise.all([db.user.findMany({ where, skip, take, orderBy: { createdAt: 'desc' }, include: { role: true, _count: { select: { greetings: true } } } }), db.user.count({ where })]);
  res.json({ items: rows.map((u) => ({ id: u.id, email: u.email, name: u.name, status: u.status, role: u.role?.key ?? null, createdAt: u.createdAt, lastLoginAt: u.lastLoginAt, greetings: u._count.greetings })), total, page, pages: Math.max(1, Math.ceil(total / take)), roles: await db.role.findMany({ select: { key: true, name: true }, orderBy: { name: 'asc' } }) });
});
async function staffGuard(req: Request, targetId: string) {
  const target = await db.user.findUnique({ where: { id: targetId }, include: { role: true } });
  if (!target) throw notFound('User');
  if (target.id === req.user!.id) throw new HttpError(400, 'You cannot change your own access', 'invalid');
  if (target.role && !req.user!.permissions.includes('staff.manage')) throw new HttpError(403, 'Only a Super Admin can change staff accounts', 'forbidden');
  return target;
}
admin.post('/users/:id/status', may('users.manage'), async (req, res) => {
  const { status } = parse(z.object({ status: z.enum(['ACTIVE', 'BANNED']) }), req.body);
  const u = await staffGuard(req, id(req));
  await db.$transaction([db.user.update({ where: { id: u.id }, data: { status } }), ...(status === 'BANNED' ? [db.session.deleteMany({ where: { userId: u.id } }), db.greetingLink.updateMany({ where: { userId: u.id, status: 'ACTIVE' }, data: { status: 'BLOCKED' } }), db.scheduledWish.updateMany({ where: { userId: u.id, status: { in: ['PENDING', 'READY'] } }, data: { status: 'CANCELLED', recipientEmail: null, finishedAt: new Date() } })] : [])]);
  await audit(req, status === 'BANNED' ? 'ban' : 'unban', 'user', u.id);
  res.json({ ok: true });
});
admin.post('/users/:id/role', may('staff.manage'), async (req, res) => {
  const { role } = parse(z.object({ role: z.string().max(40).nullable() }), req.body);
  const u = await staffGuard(req, id(req));
  const r = role ? await db.role.findUnique({ where: { key: role } }) : null;
  if (role && !r) throw notFound('Role');
  await db.$transaction([db.user.update({ where: { id: u.id }, data: { roleId: r?.id ?? null } }), db.session.deleteMany({ where: { userId: u.id } })]);
  await audit(req, 'set role', 'user', u.id, { role });
  res.json({ ok: true });
});
admin.post('/users', may('staff.manage'), async (req, res) => {
  const d = parse(signUpSchema.extend({ role: z.string().max(40) }), req.body);
  const r = await db.role.findUnique({ where: { key: d.role } });
  if (!r) throw notFound('Role');
  const u = await db.user.create({ data: { name: d.name, email: d.email, passwordHash: await hashPassword(d.password), roleId: r.id } });
  await audit(req, 'create', 'user', u.id, { role: d.role });
  res.status(201).json({ id: u.id });
});
admin.get('/activity', may('users.manage'), async (req, res) => {
  const { skip, take, page } = pageOf(req.query, 40);
  const [rows, total] = await Promise.all([db.adminActivityLog.findMany({ skip, take, orderBy: { createdAt: 'desc' }, include: { user: { select: { name: true } } } }), db.adminActivityLog.count()]);
  res.json({ items: rows, total, page, pages: Math.max(1, Math.ceil(total / take)) });
});

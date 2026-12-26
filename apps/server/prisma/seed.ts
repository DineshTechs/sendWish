/** Loads launch content. Runs at every release: it adds each entry once, leaves edited entries alone and does not bring back deleted ones. */
import { CATEGORIES, EVERYDAY_SLUGS, FESTIVAL_TEXTS, FESTIVALS, FULL_LANGUAGES, FUNNY_WISHES, LATER_WISHES, LOCAL_WISHES, MEME_TEMPLATES, PAGES, TEMPLATE_STYLES, TEMPLATES, WISH_CATEGORIES, WISHES } from '@sendwish/content';
import type { SectionKey } from '@sendwish/content';
import { LANGUAGES, signUpSchema } from '@sendwish/shared';
import { db } from '../src/lib/db';
import { hashPassword } from '../src/lib/security';
import { importWishes, saveFestival, type FestivalInput } from '../src/modules/import';
import { PERMISSIONS, ROLES } from '../src/modules/roles';
import { settingsSchema } from '../src/modules/site';

const textsOf = (slug: string) =>
  Object.entries(FESTIVAL_TEXTS[slug] ?? {}).flatMap(([lang, t]) => (['name', 'greeting', 'summary', 'description', 'dateMethod'] as const).flatMap((field) => (t[field] ? [{ lang, field, value: t[field] }] : [])));
const sectionsOf = (slug: string) =>
  Object.entries(FESTIVAL_TEXTS[slug] ?? {}).flatMap(([lang, t]) => Object.entries(t.sections ?? {}).map(([section, body]) => ({ section: section as SectionKey, lang, body })));

/** Puts the full pages of a new language into an installation that already had the festivals. This happens once per language. */
async function addFullPages(slugs: string[]) {
  const key = 'content:full-languages';
  const done = ((await db.siteSetting.findUnique({ where: { key } }))?.value ?? []) as string[];
  const langs = FULL_LANGUAGES.filter((l) => !done.includes(l));
  if (!langs.length) return 0;
  const rows = await db.festival.findMany({ where: { slug: { in: slugs } }, include: { info: { where: { lang: 'en' } } } });
  let count = 0;
  for (const row of rows) {
    const launch = FESTIVALS.find((f) => f.slug === row.slug);
    if (!launch) continue;
    // A translation of an English text that an editor has changed since would say something else, so it is left out.
    const same = { name: true, greeting: true, summary: row.summary === launch.summary, description: row.description === (launch.description ?? ''), dateMethod: row.dateMethod === (launch.method ?? '') };
    const texts = textsOf(row.slug).filter((t) => langs.includes(t.lang) && same[t.field]);
    const sections = sectionsOf(row.slug).filter((s) => langs.includes(s.lang) && row.info.some((i) => i.section === s.section && i.body === launch.sections[s.section]));
    // Text that an editor already wrote in the language stays as it is.
    count += (await db.translation.createMany({ data: texts.map((t) => ({ ...t, entityType: 'festival', entityId: row.id })), skipDuplicates: true })).count;
    count += (await db.festivalHistory.createMany({ data: sections.map((s) => ({ ...s, festivalId: row.id })), skipDuplicates: true })).count;
  }
  const value = [...done, ...langs];
  await db.siteSetting.upsert({ where: { key }, create: { key, value }, update: { value } });
  return count;
}

export async function seed(log: (line: string) => void = console.log) {
  for (const [key, label] of Object.entries(PERMISSIONS)) await db.permission.upsert({ where: { key }, create: { key, label }, update: { label } });
  for (const r of ROLES) {
    const role = await db.role.upsert({ where: { key: r.key }, create: { key: r.key, name: r.name }, update: { name: r.name } });
    await db.rolePermission.deleteMany({ where: { roleId: role.id, permissionKey: { notIn: r.permissions } } });
    await db.rolePermission.createMany({ data: r.permissions.map((permissionKey) => ({ roleId: role.id, permissionKey })), skipDuplicates: true });
  }
  await db.language.createMany({ data: LANGUAGES.map((l, sortOrder) => ({ code: l.code, name: l.name, nativeName: l.nativeName, dir: l.dir, isReviewed: l.code === 'en', sortOrder })), skipDuplicates: true });
  await db.wishCategory.createMany({ data: WISH_CATEGORIES.map((c, sortOrder) => ({ ...c, sortOrder })), skipDuplicates: true });
  await db.templateCategory.createMany({ data: TEMPLATE_STYLES.map((c, sortOrder) => ({ ...c, sortOrder })), skipDuplicates: true });
  await db.siteSetting.createMany({ data: [{ key: 'site', value: settingsSchema.parse({}) }], skipDuplicates: true });

  // The site was called SendWish before it had its own address. The new name replaces the old one once, and nothing else in edited texts changes.
  if (!(await db.siteSetting.findUnique({ where: { key: 'content:name' } }))) {
    const renamed = (text: string) => text.replaceAll('SendWish', 'UtsavWish');
    const site = await db.siteSetting.findUniqueOrThrow({ where: { key: 'site' } });
    await db.siteSetting.update({ where: { key: 'site' }, data: { value: JSON.parse(renamed(JSON.stringify(site.value))) } });
    for (const p of await db.contentPage.findMany({ where: { OR: (['title', 'summary', 'body', 'seoTitle', 'seoDescription'] as const).map((field) => ({ [field]: { contains: 'SendWish' } })) } }))
      await db.contentPage.update({ where: { id: p.id }, data: { title: renamed(p.title), summary: renamed(p.summary), body: renamed(p.body), seoTitle: p.seoTitle && renamed(p.seoTitle), seoDescription: p.seoDescription && renamed(p.seoDescription) } });
    await db.siteSetting.create({ data: { key: 'content:name', value: 1 } });
  }

  const have = new Set((await db.festival.findMany({ select: { slug: true } })).map((f) => f.slug));
  // What earlier runs added. An entry named here and missing from its table was deleted by an editor.
  const before = ((await db.siteSetting.findUnique({ where: { key: 'content:added' } }))?.value ?? {}) as Partial<Record<'festivals' | 'categories' | 'pages', string[]>>;
  const added = FESTIVALS.filter((f) => !have.has(f.slug) && !before.festivals?.includes(f.slug));
  // A new festival still needs its categories, even if one of them was deleted.
  const needed = new Set(added.flatMap((f) => [f.category, ...(f.also ?? [])]));
  await db.festivalCategory.createMany({ data: CATEGORIES.map((c, sortOrder) => ({ ...c, sortOrder })).filter((c) => needed.has(c.slug) || !before.categories?.includes(c.slug)), skipDuplicates: true });
  for (const f of added) {
    const input: FestivalInput = {
      slug: f.slug, name: f.name, altNames: f.alt, kind: f.kind ?? 'FESTIVAL', category: f.category, categories: f.also, tradition: f.tradition, countries: f.countries, greeting: f.greeting, summary: f.summary, description: f.description,
      calendarSystem: f.calendar ?? (f.rule ? 'GREGORIAN' : 'NONE'), dateRule: f.rule as FestivalInput['dateRule'], dateMethod: f.method, durationDays: f.days, scene: f.scene, palette: f.palette,
      wishesPath: f.wishesPath ?? (f.kind === 'PERSONAL' ? `/${f.slug}-wishes` : `/wishes/${f.slug}-wishes`), importance: f.importance, isMajor: f.major ?? false, isPublished: true, reviewStatus: 'NEEDS_REVIEW',
      sections: [...Object.entries(f.sections).map(([section, body]) => ({ section: section as SectionKey, body })), ...sectionsOf(f.slug)], sources: f.sources.map(([title, publisher, url]) => ({ title, publisher, url })),
      regions: f.regions?.map((r) => ({ country: r.country, state: r.state, localName: r.name, note: r.note, dateOffset: r.offset })), dates: f.dates?.map((d) => ({ date: d.date, source: d.source, sourceUrl: d.url })),
      translations: textsOf(f.slug),
    };
    try {
      await saveFestival(input, { by: 'Launch content' });
    } catch (e) {
      throw new Error(`Festival "${f.slug}" could not be saved`, { cause: e });
    }
  }
  log(`Festivals: ${added.length} added, ${have.size} already there`);

  // The library fills only new installations or new festivals, so messages an editor deleted do not return.
  const fresh = new Set(added.map((f) => f.slug));
  const featured = new Set<string>();
  // Messages in more languages came later. They are added once to an installation that already had the festivals.
  const topUp = !(await db.siteSetting.findUnique({ where: { key: 'content:languages' } }));
  const later = !(await db.siteSetting.findUnique({ where: { key: 'content:messages-2' } }));
  const everyday = !(await db.siteSetting.findUnique({ where: { key: 'content:everyday' } }));
  const humour = !(await db.siteSetting.findUnique({ where: { key: 'content:humour' } }));
  const report = await importWishes([...WISHES.filter((w) => fresh.has(w.festival)), ...LATER_WISHES.filter((w) => later && have.has(w.festival)), ...FUNNY_WISHES.filter((w) => humour && have.has(w.festival)), ...LOCAL_WISHES.filter((w) => topUp || fresh.has(w.festival) || (everyday && have.has(w.festival) && EVERYDAY_SLUGS.includes(w.festival)))].map((w) => {
    const first = !featured.has(w.festival);
    featured.add(w.festival);
    return { ...w, isFeatured: first && fresh.has(w.festival) };
  }));
  if (report.errors.length) throw new Error(`Messages could not be saved: ${JSON.stringify(report.errors.slice(0, 5))}`);
  log(`Messages: ${report.added} added`);
  if (later) await db.siteSetting.create({ data: { key: 'content:messages-2', value: 1 } });
  if (everyday) {
    const rows = await db.festival.findMany({ where: { slug: { in: EVERYDAY_SLUGS.filter((s) => have.has(s)) } }, select: { id: true, slug: true, summary: true } });
    const texts = rows.flatMap((f) => textsOf(f.slug).filter((t) => ['name', 'greeting'].includes(t.field) || (t.field === 'summary' && f.summary === FESTIVALS.find((x) => x.slug === f.slug)?.summary)).map((t) => ({ ...t, entityType: 'festival', entityId: f.id })));
    await db.translation.createMany({ data: texts, skipDuplicates: true });
    await db.siteSetting.create({ data: { key: 'content:everyday', value: 1 } });
  }
  if (topUp) {
    const rows = await db.festival.findMany({ where: { slug: { in: [...have] } }, select: { id: true, slug: true } });
    // A text that an editor already wrote stays as it is.
    const texts = await db.translation.createMany({ data: rows.flatMap((f) => textsOf(f.slug).map((t) => ({ ...t, entityType: 'festival', entityId: f.id }))), skipDuplicates: true });
    if (have.has('hanukkah')) await db.festival.update({ where: { slug: 'hanukkah' }, data: { categories: { connect: { slug: 'jewish' } } } });
    await db.siteSetting.create({ data: { key: 'content:languages', value: 1 } });
    log(`Translations: ${texts.count} added`);
  }

  log(`Festival pages in more languages: ${await addFullPages([...have])} texts added`);

  const [festivals, styles] = await Promise.all([db.festival.findMany({ select: { id: true, slug: true } }), db.templateCategory.findMany()]);
  const { count } = await db.greetingTemplate.createMany({
    data: [...TEMPLATES.filter((t) => fresh.has(t.festival)), ...MEME_TEMPLATES.filter((t) => humour && have.has(t.festival))].map((t) => ({ slug: t.slug, name: t.name, type: t.type as 'ANIMATED', festivalId: festivals.find((f) => f.slug === t.festival)!.id, categoryId: styles.find((s) => s.slug === t.style)!.id, design: t.design, isFeatured: t.featured, sortOrder: t.order })),
    skipDuplicates: true,
  });
  if (humour) await db.siteSetting.create({ data: { key: 'content:humour', value: 1 } });
  log(`Templates: ${count} added`);
  const pages = await db.contentPage.createMany({ data: PAGES.filter((p) => !before.pages?.includes(p.slug)).map((p) => ({ ...p, isPublished: true })), skipDuplicates: true });
  log(`Pages: ${pages.count} added`);
  const slugs = (old: string[] = [], now: { slug: string }[]) => [...new Set([...old, ...now.map((x) => x.slug)])];
  const value = { festivals: slugs(before.festivals, FESTIVALS), categories: slugs(before.categories, CATEGORIES), pages: slugs(before.pages, PAGES) };
  await db.siteSetting.upsert({ where: { key: 'content:added' }, create: { key: 'content:added', value }, update: { value } });

  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
  if (email && password && !(await db.user.findFirst({ where: { role: { key: 'super_admin' } } }))) {
    const admin = signUpSchema.parse({ name: 'Site owner', email, password });
    const role = await db.role.findUniqueOrThrow({ where: { key: 'super_admin' } });
    await db.user.upsert({ where: { email: admin.email }, create: { name: admin.name, email: admin.email, passwordHash: await hashPassword(admin.password), roleId: role.id }, update: { roleId: role.id } });
    log(`Administrator created: ${admin.email}`);
  }
}

if (process.argv[1]?.replaceAll('\\', '/').endsWith('prisma/seed.ts') || process.env.RUN_SEED === '1') {
  try {
    await seed();
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  }
  await db.$disconnect();
}

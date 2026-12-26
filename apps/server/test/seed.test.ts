import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { seed } from '../prisma/seed';
import { db } from '../src/lib/db';
import { http } from './helpers';

/** The live site runs the seed at every release. */
describe('running the seed again', () => {
  const quiet = () => seed(() => {});
  beforeAll(quiet, 120_000);
  afterAll(async () => {
    // Forget what was added, so that the deleted entries return for the other tests.
    await db.siteSetting.deleteMany({ where: { key: 'content:added' } });
    await quiet();
    await db.$disconnect();
  }, 120_000);

  it('keeps what an editor changed and does not bring back what an editor deleted', async () => {
    const before = await db.siteSetting.findUniqueOrThrow({ where: { key: 'site' } });
    const holi = await db.festival.findUniqueOrThrow({ where: { slug: 'holi' } });
    const about = await db.contentPage.findFirstOrThrow({ orderBy: { slug: 'asc' } });
    const category = await db.festivalCategory.create({ data: { slug: 'seed-test', name: 'Test' } });
    try {
      await db.festival.update({ where: { id: holi.id }, data: { summary: 'Edited by hand', isPublished: false } });
      await db.siteSetting.update({ where: { key: 'site' }, data: { value: { ...(before.value as object), contactEmail: 'edited@sendwish.test' } } });
      await db.festival.delete({ where: { slug: 'teddy-day' } });
      await db.contentPage.delete({ where: { id: about.id } });
      const wishes = await db.wish.count();
      const templates = await db.greetingTemplate.count();
      await quiet();
      expect(await db.festival.findUnique({ where: { slug: 'holi' } })).toMatchObject({ summary: 'Edited by hand', isPublished: false });
      expect((await db.siteSetting.findUniqueOrThrow({ where: { key: 'site' } })).value).toMatchObject({ contactEmail: 'edited@sendwish.test' });
      expect(await db.festival.findUnique({ where: { slug: 'teddy-day' } })).toBeNull();
      expect(await db.contentPage.findUnique({ where: { slug: about.slug } })).toBeNull();
      expect(await db.festivalCategory.findUnique({ where: { slug: 'seed-test' } })).not.toBeNull();
      expect(await db.wish.count()).toBe(wishes);
      expect(await db.greetingTemplate.count()).toBe(templates);
    } finally {
      await db.festivalCategory.delete({ where: { id: category.id } });
      await db.festival.update({ where: { id: holi.id }, data: { summary: holi.summary, isPublished: holi.isPublished } });
      await db.siteSetting.update({ where: { key: 'site' }, data: { value: before.value as object } });
    }
  }, 120_000);
});

describe('a new language in an installation that is already in use', () => {
  it('adds the missing texts once and keeps those of an editor', async () => {
    const holi = await db.festival.findUniqueOrThrow({ where: { slug: 'holi' }, include: { info: true } });
    const texts = await db.translation.findMany({ where: { entityType: 'festival', entityId: holi.id } });
    const where = (section: 'HISTORY' | 'FOOD' | 'WHY' | 'ORIGIN', lang: string) => ({ festivalId_section_lang: { festivalId: holi.id, section, lang } });
    try {
      await db.festivalHistory.deleteMany({ where: { festivalId: holi.id, lang: 'hi' } });
      await db.translation.deleteMany({ where: { entityId: holi.id, lang: 'hi', field: 'description' } });
      await db.festivalHistory.create({ data: { festivalId: holi.id, section: 'HISTORY', lang: 'hi', body: 'संपादक का लेख' } });
      await db.festivalHistory.update({ where: where('FOOD', 'en'), data: { body: 'New food text' } });
      await db.siteSetting.deleteMany({ where: { key: 'content:full-languages' } });
      await seed(() => {});
      expect((await db.festivalHistory.findUnique({ where: where('HISTORY', 'hi') }))?.body).toBe('संपादक का लेख');
      expect((await db.festivalHistory.findUnique({ where: where('WHY', 'hi') }))?.body).toContain('होली');
      expect(await db.festivalHistory.findUnique({ where: where('FOOD', 'hi') })).toBeNull();
      expect(await db.translation.count({ where: { entityId: holi.id, lang: 'hi', field: 'description' } })).toBe(1);
      await db.festivalHistory.delete({ where: where('ORIGIN', 'hi') });
      await seed(() => {});
      expect(await db.festivalHistory.findUnique({ where: where('ORIGIN', 'hi') })).toBeNull();
    } finally {
      await db.festivalHistory.deleteMany({ where: { festivalId: holi.id } });
      await db.festivalHistory.createMany({ data: holi.info });
      await db.translation.deleteMany({ where: { entityType: 'festival', entityId: holi.id } });
      await db.translation.createMany({ data: texts });
    }
  }, 120_000);
});

describe('health', () => {
  it('is good only when the database has content', async () => {
    await http().get('/api/v1/health').expect(200, { ok: true });
    const find = vi.spyOn(db.festival, 'findFirst').mockResolvedValue(null);
    await http().get('/api/v1/health').expect(503, { ok: false });
    find.mockRestore();
  });
});

describe('the change of name', () => {
  it('replaces the old name in settings and pages once and keeps the rest', async () => {
    const quiet = () => seed(() => {});
    const site = await db.siteSetting.findUniqueOrThrow({ where: { key: 'site' } });
    const page = await db.contentPage.findUniqueOrThrow({ where: { slug: 'terms' } });
    try {
      await db.siteSetting.deleteMany({ where: { key: 'content:name' } });
      await db.siteSetting.update({ where: { key: 'site' }, data: { value: { ...(site.value as object), siteName: 'SendWish', tagline: 'Kept' } } });
      await db.contentPage.update({ where: { id: page.id }, data: { body: 'SendWish, edited by hand.' } });
      await quiet();
      expect((await db.siteSetting.findUniqueOrThrow({ where: { key: 'site' } })).value).toMatchObject({ siteName: 'UtsavWish', tagline: 'Kept' });
      expect((await db.contentPage.findUniqueOrThrow({ where: { id: page.id } })).body).toBe('UtsavWish, edited by hand.');
      await db.siteSetting.update({ where: { key: 'site' }, data: { value: { ...(site.value as object), siteName: 'SendWish' } } });
      await quiet();
      expect((await db.siteSetting.findUniqueOrThrow({ where: { key: 'site' } })).value).toMatchObject({ siteName: 'SendWish' });
    } finally {
      await db.siteSetting.update({ where: { key: 'site' }, data: { value: site.value as object } });
      await db.contentPage.update({ where: { id: page.id }, data: { body: page.body } });
    }
  }, 120_000);
});

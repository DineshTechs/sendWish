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

describe('health', () => {
  it('is good only when the database has content', async () => {
    await http().get('/api/v1/health').expect(200, { ok: true });
    const find = vi.spyOn(db.festival, 'findFirst').mockResolvedValue(null);
    await http().get('/api/v1/health').expect(503, { ok: false });
    find.mockRestore();
  });
});

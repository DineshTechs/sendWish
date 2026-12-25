import { day, db, isoDay } from '../lib/db';

const top = (rows: { name: string; count: number }[]) => rows;

export async function dashboard(days: number) {
  const since = day(isoDay(new Date(Date.now() - (days - 1) * 86_400_000)));
  const monthAgo = day(isoDay(new Date(Date.now() - 29 * 86_400_000)));
  const [created, forwarded, inPeriod, views, shares, festivals, templates, wishes, languages, daily, viewDays, shareChannels, today, month, visitDays, pages, openReports, users] = await Promise.all([
    db.greetingLink.count(),
    db.greetingLink.count({ where: { parentId: { not: null } } }),
    db.greetingLink.count({ where: { createdAt: { gte: since } } }),
    db.greetingView.aggregate({ _sum: { count: true } }),
    db.greetingShare.aggregate({ _sum: { count: true } }),
    db.$queryRaw<{ name: string; count: number }[]>`SELECT f.name, count(*)::int AS count FROM "GreetingLink" g JOIN "Festival" f ON f.id = g."festivalId" WHERE g."createdAt" >= ${since} GROUP BY f.name ORDER BY count DESC, f.name LIMIT 8`,
    db.$queryRaw<{ name: string; count: number }[]>`SELECT t.name, count(*)::int AS count FROM "GreetingLink" g JOIN "GreetingTemplate" t ON t.id = g."templateId" WHERE g."createdAt" >= ${since} GROUP BY t.name ORDER BY count DESC, t.name LIMIT 8`,
    db.wish.findMany({ where: { OR: [{ copyCount: { gt: 0 } }, { shareCount: { gt: 0 } }, { useCount: { gt: 0 } }] }, orderBy: [{ shareCount: 'desc' }, { useCount: 'desc' }, { copyCount: 'desc' }], take: 8, select: { text: true, copyCount: true, shareCount: true, useCount: true } }),
    db.$queryRaw<{ name: string; count: number }[]>`SELECT l.name, count(*)::int AS count FROM "GreetingLink" g JOIN "Language" l ON l.code = g.lang WHERE g."createdAt" >= ${since} GROUP BY l.name ORDER BY count DESC`,
    db.$queryRaw<{ day: string; created: number; forwarded: number }[]>`SELECT to_char(g."createdAt", 'YYYY-MM-DD') AS day, count(*) FILTER (WHERE g."parentId" IS NULL)::int AS created, count(*) FILTER (WHERE g."parentId" IS NOT NULL)::int AS forwarded FROM "GreetingLink" g WHERE g."createdAt" >= ${since} GROUP BY 1`,
    db.greetingView.groupBy({ by: ['day'], where: { day: { gte: since } }, _sum: { count: true } }),
    db.greetingShare.groupBy({ by: ['channel'], where: { day: { gte: since } }, _sum: { count: true }, orderBy: { _sum: { count: 'desc' } } }),
    db.visitorDay.count({ where: { day: day() } }),
    db.$queryRaw<{ n: number }[]>`SELECT count(DISTINCT visitor)::int AS n FROM "VisitorDay" WHERE day >= ${monthAgo}`,
    db.visitorDay.groupBy({ by: ['day'], where: { day: { gte: since } }, _count: true }),
    db.pageCount.groupBy({ by: ['path'], where: { day: { gte: since } }, _sum: { count: true }, orderBy: { _sum: { count: 'desc' } }, take: 10 }),
    db.report.count({ where: { status: 'OPEN' } }),
    db.user.count(),
  ]);
  const series = Array.from({ length: days }, (_, i) => {
    const d = isoDay(new Date(since.getTime() + i * 86_400_000));
    const made = daily.find((x) => x.day === d);
    return { day: d, created: made?.created ?? 0, forwarded: made?.forwarded ?? 0, views: viewDays.find((x) => isoDay(x.day) === d)?._sum.count ?? 0, visitors: visitDays.find((x) => isoDay(x.day) === d)?._count ?? 0 };
  });
  return {
    totals: { created, forwarded, inPeriod, views: views._sum.count ?? 0, shares: shares._sum.count ?? 0, visitorsToday: today, visitorsMonth: month[0]?.n ?? 0, openReports, users },
    series, festivals: top(festivals), templates: top(templates), languages: top(languages),
    wishes: wishes.map((w) => ({ name: w.text, count: w.copyCount + w.shareCount + w.useCount })), channels: shareChannels.map((c) => ({ name: c.channel, count: c._sum.count ?? 0 })), pages: pages.map((p) => ({ name: p.path, count: p._sum.count ?? 0 })),
  };
}

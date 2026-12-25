import dns from 'node:dns/promises';
import net from 'node:net';
import { db } from '../lib/db';
import { log } from '../lib/log';
import { storage } from '../lib/storage';

const blocked = new net.BlockList();
for (const [a, n] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 3]] as const) blocked.addSubnet(a, n, 'ipv4');
for (const [a, n] of [['::', 127], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8], ['64:ff9b::', 96]] as const) blocked.addSubnet(a, n, 'ipv6');
export const isPrivateAddress = (ip: string) => {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip)?.[1];
  return mapped ? blocked.check(mapped, 'ipv4') : blocked.check(ip, net.isIPv6(ip) ? 'ipv6' : 'ipv4');
};

/** HTTP status of a public address, or 0. Every redirect is checked too, so a source link cannot reach internal services. */
async function statusOf(url: string): Promise<number> {
  try {
    for (let hop = 0; hop < 5; hop++) {
      const u = new URL(url);
      if (!/^https?:$/.test(u.protocol)) return 0;
      const addresses = await dns.lookup(u.hostname, { all: true });
      if (addresses.some((a) => isPrivateAddress(a.address))) return 0;
      const r = await fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(12_000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; link-check)' } });
      await r.body?.cancel();
      const next = r.headers.get('location');
      if (r.status < 300 || r.status > 399 || !next) return r.status;
      url = new URL(next, u).toString();
    }
  } catch {
    /* unreachable */
  }
  return 0;
}

export async function checkLinks(count = 40) {
  const rows = await db.festivalSource.findMany({ orderBy: [{ lastChecked: { sort: 'asc', nulls: 'first' } }], take: count });
  let broken = 0;
  for (const row of rows) {
    const lastStatus = await statusOf(row.url);
    // 403 and 429 mean that the site refuses robots; the page may still open for people.
    if (lastStatus !== 200 && lastStatus !== 403 && lastStatus !== 429) broken++;
    await db.festivalSource.update({ where: { id: row.id }, data: { lastStatus, lastChecked: new Date() } });
  }
  return { checked: rows.length, broken };
}

/** Removes data that is no longer needed. */
export async function cleanUp(now = new Date()) {
  const ago = (days: number) => new Date(now.getTime() - days * 86_400_000);
  await db.session.deleteMany({ where: { expiresAt: { lt: now } } });
  // The spam code is useful for a day only.
  await db.greetingLink.updateMany({ where: { creatorHash: { not: null }, createdAt: { lt: ago(2) } }, data: { creatorHash: null } });
  await db.greetingLink.updateMany({ where: { expiresAt: { lt: now }, senderPhone: { not: null } }, data: { senderPhone: null } });
  await db.visitorDay.deleteMany({ where: { day: { lt: ago(400) } } });
  // Photos nobody uses: never attached, or attached only to greetings that ended a month ago.
  const unused = await db.uploadedMedia.findMany({ where: { kind: 'photo', createdAt: { lt: ago(2) }, greetings: { none: { OR: [{ status: 'ACTIVE', expiresAt: null }, { status: 'ACTIVE', expiresAt: { gt: ago(30) } }, { status: 'BLOCKED', createdAt: { gt: ago(90) } }] } } }, take: 200 });
  for (const m of unused) {
    await storage.remove(m.key);
    await db.uploadedMedia.delete({ where: { id: m.id } });
  }
  return { photos: unused.length };
}

export function startJobs() {
  const run = async () => {
    try {
      const links = await checkLinks();
      const clean = await cleanUp();
      log.info({ links, clean }, 'Daily maintenance finished');
    } catch (err) {
      log.error({ err }, 'Daily maintenance failed');
    }
  };
  setTimeout(run, 60_000).unref();
  setInterval(run, 86_400_000).unref();
}

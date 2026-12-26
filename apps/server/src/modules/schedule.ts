import { scheduleSchema, whenSchema, type ScheduledWishItem } from '@sendwish/shared';
import { Router, type Request } from 'express';
import { z } from 'zod';
import { config } from '../lib/config';
import { db } from '../lib/db';
import { HttpError, notFound, parse } from '../lib/http';
import { log } from '../lib/log';
import { mailEnabled, sendMail } from '../lib/mail';
import { isPushService, pushEnabled, pushTo } from '../lib/push';
import { limit, sameCode, signed } from '../lib/security';
import { zonedTime } from '../lib/time';
import { findOpen, greetingUrl } from './greetings';
import { getSettings } from './site';

const MINUTE = 60_000;
const DAY = 86_400_000;
export const MAX_WAITING = 50;
export const MAX_EMAILS_A_DAY = 20;
const MAX_TRIES = 5;

const optOutCode = (email: string) => signed('no-email', email.toLowerCase());
const stopCode = (id: string) => signed('stop', id);

const include = { greeting: { include: { festival: { select: { slug: true, name: true } } } } } as const;
type Row = NonNullable<Awaited<ReturnType<typeof one>>>;
const one = (id: string) => db.scheduledWish.findUnique({ where: { id }, include });
const isAvailable = (g: { status: string; expiresAt: Date | null }) => g.status === 'ACTIVE' && (!g.expiresAt || g.expiresAt > new Date());

const toItem = (r: Row): ScheduledWishItem => ({
  id: r.id, token: r.greeting.token, url: greetingUrl(r.greeting.token), title: r.greeting.title, recipientName: r.greeting.recipientName, festival: r.greeting.festival.slug,
  channel: r.channel, recipientEmail: r.recipientEmail, sendAt: r.sendAt.toISOString(), timezone: r.timezone, status: r.status, problem: r.problem, available: isAvailable(r.greeting),
});

function moment(d: { date: string; time: string; timezone: string }, expiresAt: Date | null) {
  const at = zonedTime(d.date, d.time, d.timezone);
  const bad = (field: string, message: string) => new HttpError(400, message, 'invalid', { [field]: message });
  if (at.getTime() < Date.now() + MINUTE / 2) throw bad('time', 'Choose a time that is still to come');
  if (at.getTime() > Date.now() + 730 * DAY) throw bad('date', 'Choose a date within the next two years');
  if (expiresAt && at >= expiresAt) throw bad('date', 'The link of this greeting ends before that. Choose an earlier date, or change when the link ends.');
  return at;
}

// ---------- For the signed-in person (mounted under /me) ----------
export const scheduleRoutes = Router();
const mine = async (req: Request) => {
  const id = parse(z.uuid(), req.params.id);
  const row = await db.scheduledWish.findFirst({ where: { id, userId: req.user!.id }, include });
  if (!row) throw notFound('Scheduled wish');
  return row;
};
scheduleRoutes.get('/', async (req, res) => {
  const where = { userId: req.user!.id };
  const [open, closed] = await Promise.all([
    db.scheduledWish.findMany({ where: { ...where, status: { in: ['PENDING', 'SENDING', 'READY'] } }, include, orderBy: { sendAt: 'asc' } }),
    db.scheduledWish.findMany({ where: { ...where, status: { in: ['SENT', 'FAILED'] } }, include, orderBy: { finishedAt: 'desc' }, take: 10 }),
  ]);
  res.json({ items: [...open, ...closed].map(toItem) });
});
scheduleRoutes.post('/', async (req, res) => {
  const d = parse(scheduleSchema, req.body);
  const userId = req.user!.id;
  const g = await findOpen(d.token);
  const sendAt = moment(d, g.expiresAt);
  if ((await db.scheduledWish.count({ where: { userId, status: { in: ['PENDING', 'SENDING', 'READY'] } } })) >= MAX_WAITING) throw new HttpError(400, `You can have ${MAX_WAITING} wishes waiting. Remove one first.`, 'limit');
  if (d.channel === 'EMAIL') {
    if (!mailEnabled) throw new HttpError(400, 'Sending by email is not set up. Choose a reminder.', 'mail_off');
    const u = await db.user.findUniqueOrThrow({ where: { id: userId } });
    if (!u.emailVerifiedAt) throw new HttpError(403, 'Confirm your own email address first. We have sent you a link.', 'unverified');
    if ((await db.scheduledWish.count({ where: { userId, channel: 'EMAIL', createdAt: { gt: new Date(Date.now() - DAY) } } })) >= MAX_EMAILS_A_DAY) throw new HttpError(429, `You can schedule ${MAX_EMAILS_A_DAY} emails a day. Use reminders for the others.`, 'limit');
    if (await db.emailOptOut.findUnique({ where: { code: optOutCode(d.email!) } })) throw new HttpError(400, 'This person does not want email from this site. Choose a reminder and send it yourself.', 'invalid', { email: 'This address does not accept our email' });
  }
  const row = await db.scheduledWish.create({ data: { userId, greetingId: g.id, channel: d.channel, ...(d.channel === 'EMAIL' ? { recipientEmail: d.email, recipientCode: optOutCode(d.email!) } : {}), sendAt, nextTryAt: sendAt, timezone: d.timezone }, include });
  res.status(201).json(toItem(row));
});
scheduleRoutes.patch('/:id', async (req, res) => {
  const row = await mine(req);
  const d = parse(whenSchema, req.body);
  const sendAt = moment(d, row.greeting.expiresAt);
  // The condition keeps a wish that is being sent at this moment from being changed.
  const { count } = await db.scheduledWish.updateMany({ where: { id: row.id, status: { in: ['PENDING', 'READY'] } }, data: { sendAt, nextTryAt: sendAt, timezone: d.timezone, status: 'PENDING', attempts: 0, problem: null } });
  if (!count) throw new HttpError(409, 'This wish has already gone out', 'conflict');
  res.json(toItem((await one(row.id))!));
});
/** The sender has sent the wish after a reminder. */
scheduleRoutes.post('/:id/done', async (req, res) => {
  const row = await mine(req);
  await db.scheduledWish.updateMany({ where: { id: row.id, channel: 'REMINDER', status: { in: ['PENDING', 'READY'] } }, data: { status: 'SENT', finishedAt: new Date() } });
  res.status(204).end();
});
scheduleRoutes.delete('/:id', async (req, res) => {
  const row = await mine(req);
  const { count } = await db.scheduledWish.updateMany({ where: { id: row.id, status: { not: 'SENDING' } }, data: { status: 'CANCELLED', recipientEmail: null, finishedAt: new Date() } });
  if (!count) throw new HttpError(409, 'This wish is being sent right now', 'conflict');
  res.status(204).end();
});
/** For phones and computers that cannot show browser reminders. */
scheduleRoutes.get('/:id/reminder.ics', async (req, res) => {
  const r = toItem(await mine(req));
  const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const text = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n');
  const at = new Date(r.sendAt);
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//UtsavWish//Scheduled wish//EN', 'BEGIN:VEVENT', `UID:${r.id}@sendwish`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(at)}`, `DTEND:${stamp(new Date(at.getTime() + 15 * MINUTE))}`, `SUMMARY:${text(`Send: ${r.title}${r.recipientName ? ` to ${r.recipientName}` : ''}`)}`, `DESCRIPTION:${text(r.url)}`, `URL:${r.url}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Send your wish', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
  // Long lines are folded by bytes, as calendar apps expect.
  const fold = (l: string) => {
    const out: string[] = [];
    let part = '';
    for (const c of l) {
      if (Buffer.byteLength(part + c) > 73) {
        out.push(part);
        part = ' ';
      }
      part += c;
    }
    return [...out, part].join('\r\n');
  };
  res.attachment('wish-reminder.ics').type('text/calendar').send(`${lines.map(fold).join('\r\n')}\r\n`);
});

export const deviceRoutes = Router();
const deviceSchema = z.object({ endpoint: z.string().max(1000).refine(isPushService, 'Unknown notification service'), keys: z.object({ p256dh: z.string().regex(/^[\w-]{80,100}=*$/), auth: z.string().regex(/^[\w-]{20,30}=*$/) }) });
deviceRoutes.post('/', async (req, res) => {
  if (!pushEnabled) throw new HttpError(400, 'Reminders in the browser are not set up', 'push_off');
  const { endpoint, keys } = parse(deviceSchema, req.body);
  const userId = req.user!.id;
  // A browser belongs to whoever used it last.
  await db.pushDevice.upsert({ where: { endpoint }, create: { endpoint, ...keys, userId }, update: { ...keys, userId } });
  const old = await db.pushDevice.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, skip: 10, select: { id: true } });
  if (old.length) await db.pushDevice.deleteMany({ where: { id: { in: old.map((o) => o.id) } } });
  res.status(204).end();
});
/** Lets a person see that reminders really appear on their phone. */
deviceRoutes.post('/test', limit(5, 10), async (req, res) => {
  res.json({ reached: await pushTo(req.user!.id, { title: 'Reminders work', body: 'This is how we will remind you to send a wish.', url: '/account#scheduled', tag: 'test' }) });
});
deviceRoutes.post('/remove', async (req, res) => {
  await db.pushDevice.deleteMany({ where: { endpoint: parse(z.string().max(1000), req.body?.endpoint), userId: req.user!.id } });
  res.status(204).end();
});

// ---------- For people who receive an email ----------
export const emailRoutes = Router();
const page = (title: string, body: string) => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>${title}</title><body style="font:1.15rem/1.6 system-ui;max-width:32rem;margin:12vh auto;padding:0 1.5rem;color:#2a1033"><h1>${title}</h1>${body}`;
const stopRow = async (req: Request) => {
  const id = String(req.params.id);
  if (!z.uuid().safeParse(id).success || !sameCode(String(req.params.code), stopCode(id))) throw notFound('Address');
  return id;
};
emailRoutes.get('/stop/:id/:code', async (req, res) => {
  await stopRow(req);
  res.send(page('Stop these emails?', '<p>We will not send wishes to your address again, whoever asks us to.</p><form method="post"><button style="font:inherit;font-weight:600;padding:.8rem 1.6rem;border:0;border-radius:99px;background:#b8124f;color:#fff">Stop them</button></form>'));
});
emailRoutes.post('/stop/:id/:code', async (req, res) => {
  const row = await db.scheduledWish.findUnique({ where: { id: await stopRow(req) }, select: { recipientCode: true } });
  if (row?.recipientCode) {
    await db.emailOptOut.createMany({ data: [{ code: row.recipientCode }], skipDuplicates: true });
    await db.scheduledWish.updateMany({ where: { recipientCode: row.recipientCode, status: 'PENDING' }, data: { status: 'FAILED', problem: 'This person does not want email from this site. You can still send the link yourself.', recipientEmail: null, finishedAt: new Date() } });
  }
  res.send(page('Done', '<p>You will not receive these emails again.</p>'));
});

// ---------- Delivery ----------
class Final extends Error {}

async function deliver(r: Row & { user: { status: string; email: string; emailVerifiedAt: Date | null } }) {
  if (r.user.status !== 'ACTIVE') throw new Final('This account is blocked');
  if (!isAvailable(r.greeting)) throw new Final('The greeting was removed or its link has ended');
  const { siteName } = await getSettings();
  const g = r.greeting;
  const url = greetingUrl(g.token);
  if (r.channel === 'REMINDER') {
    const who = g.recipientName ? ` to ${g.recipientName}` : '';
    const reached = await pushTo(r.userId, { title: 'Time to send your wish', body: `${g.title}${who}. Tap to send it.`, url: `/account?send=${r.id}`, tag: r.id });
    if (mailEnabled && r.user.emailVerifiedAt) {
      await sendMail({ to: r.user.email, key: `remind-${r.id}-${r.sendAt.getTime()}`, subject: `Time to send: ${g.title}${who}`, title: 'Time to send your wish', lines: [`You asked us to remind you about "${g.title}"${who}.`], button: ['Send it now', `${config.PUBLIC_URL}/account?send=${r.id}`], siteName })
        .catch((err) => { if (!reached) throw err; });
    }
    return 'READY' as const;
  }
  if (await db.emailOptOut.findUnique({ where: { code: r.recipientCode! } })) throw new Final('This person does not want email from this site. You can still send the link yourself.');
  await sendMail({
    to: r.recipientEmail!, key: `wish-${r.id}`, subject: `${g.title}, from ${g.senderName}`, title: g.title, lines: [g.message, g.senderName], button: ['Open your greeting', url], image: { url: `${config.PUBLIC_URL}/og/greeting/${g.token}.jpg`, alt: g.title },
    footer: [`${g.senderName} asked ${siteName} to send you this card. We do not keep your address after sending. You can report the card on its page.`], stopUrl: `${config.PUBLIC_URL}/api/v1/email/stop/${r.id}/${stopCode(r.id)}`, siteName,
  });
  return 'SENT' as const;
}

/** Sends everything that is due. Several servers can run this together: each row is taken by one of them. */
export async function runDue(now = new Date()) {
  // A row left in SENDING belonged to a server that stopped in the middle; it is taken again after ten minutes.
  const taken = await db.$queryRaw<{ id: string }[]>`
    UPDATE "ScheduledWish" SET status = 'SENDING', attempts = attempts + 1, "nextTryAt" = ${new Date(now.getTime() + 10 * MINUTE)}
    WHERE id IN (SELECT id FROM "ScheduledWish" WHERE status IN ('PENDING', 'SENDING') AND "nextTryAt" <= ${now} ORDER BY "nextTryAt" LIMIT 20 FOR UPDATE SKIP LOCKED)
    RETURNING id`;
  await Promise.all(taken.map(async ({ id }) => {
    const r = await db.scheduledWish.findUnique({ where: { id }, include: { ...include, user: { select: { status: true, email: true, emailVerifiedAt: true } } } });
    if (!r) return;
    try {
      const status = await deliver(r);
      await db.scheduledWish.updateMany({ where: { id }, data: { status, problem: null, recipientEmail: null, finishedAt: status === 'SENT' ? new Date() : null } });
    } catch (err) {
      const refused = Number((err as { responseCode?: number }).responseCode) >= 500;
      if (err instanceof Final || refused || r.attempts >= MAX_TRIES) {
        const problem = err instanceof Final ? err.message : refused ? 'The address did not accept the email. Check it, or send the link yourself.' : 'The email could not be sent. You can still send the link yourself.';
        await db.scheduledWish.updateMany({ where: { id }, data: { status: 'FAILED', problem, recipientEmail: null, finishedAt: new Date() } });
        if (r.channel === 'EMAIL') await pushTo(r.userId, { title: 'A wish was not sent', body: `${r.greeting.title}. ${problem}`, url: '/account#scheduled', tag: id }).catch(() => 0);
      } else {
        // 1, 4, 9 and 16 minutes later.
        await db.scheduledWish.updateMany({ where: { id }, data: { status: 'PENDING', nextTryAt: new Date(now.getTime() + r.attempts ** 2 * MINUTE) } });
      }
      log.warn({ err: (err as Error).message, attempt: r.attempts }, 'A scheduled wish was not delivered');
    }
  }));
  return taken.length;
}
export function startSchedule() {
  let busy = false;
  setInterval(async () => {
    if (busy) return;
    busy = true;
    try {
      while ((await runDue()) === 20);
    } catch (err) {
      log.error({ err }, 'Scheduled wishes could not be checked');
    }
    busy = false;
  }, 15_000).unref();
}

import { SMTPServer } from 'smtp-server';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { db } from '../src/lib/db';
import { isPushService } from '../src/lib/push';
import { zonedTime } from '../src/lib/time';
import { runDue } from '../src/modules/schedule';
import { app, card, http, owner } from './helpers';

interface Got { to: string[]; text: string }
const inbox: Got[] = [];
let refuse: number | null = null;
// A real mail server on this computer, so that the whole path is tested without sending anything out.
const smtp = new SMTPServer({
  authOptional: true, disabledCommands: ['STARTTLS'],
  onRcptTo: (_a, _s, done) => (refuse ? done(Object.assign(new Error('refused'), { responseCode: refuse })) : done()),
  onData(stream, session, done) {
    const parts: Buffer[] = [];
    stream.on('data', (c: Buffer) => parts.push(c));
    stream.on('end', () => {
      inbox.push({ to: session.envelope.rcptTo.map((r) => r.address), text: Buffer.concat(parts).toString().replace(/=\r\n/g, '').replace(/=3D/g, '=') });
      done();
    });
  },
});
beforeAll(async () => {
  await db.user.deleteMany({ where: { email: { endsWith: '@schedule.test' } } });
  await db.emailOptOut.deleteMany();
  await new Promise<void>((ok) => smtp.listen(52525, '127.0.0.1', ok));
});
afterAll(async () => {
  await new Promise<void>((ok) => smtp.close(ok));
});
beforeEach(async () => {
  await db.scheduledWish.deleteMany();
  inbox.length = 0;
  refuse = null;
});
const until = async (check: () => boolean) => {
  for (let i = 0; i < 100 && !check(); i++) await new Promise((r) => setTimeout(r, 30));
  expect(check()).toBe(true);
};
let n = 0;
async function person(verified = true) {
  const agent = request.agent(app);
  const email = `p${++n}-${Date.now()}@schedule.test`;
  const { body } = await agent.post('/api/v1/auth/signup').send({ name: 'Anita', email, password: 'a long password' }).expect(201);
  await until(() => inbox.some((m) => m.to.includes(email)));
  if (verified) await db.user.update({ where: { id: body.id }, data: { emailVerifiedAt: new Date() } });
  return { agent, email, id: body.id as string };
}
const greeting = async (over: object = {}) => (await http().post('/api/v1/greetings').send(card({ recipientName: 'Ravi', ...over })).expect(201)).body as { token: string; manageToken: string };
const day = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
const plan = (token: string, over: object = {}) => ({ token, channel: 'REMINDER', date: day(3), time: '09:00', timezone: 'Asia/Kolkata', ...over });
const later = () => new Date(Date.now() + 5 * 86_400_000);
const stored = (id: string) => db.scheduledWish.findUniqueOrThrow({ where: { id } });

it('reads the time on the clock of the chosen zone', () => {
  expect(zonedTime('2027-10-29', '09:00', 'Asia/Kolkata').toISOString()).toBe('2027-10-29T03:30:00.000Z');
  expect(zonedTime('2027-01-01', '00:00', 'America/New_York').toISOString()).toBe('2027-01-01T05:00:00.000Z');
  expect(zonedTime('2027-07-01', '00:00', 'America/New_York').toISOString()).toBe('2027-07-01T04:00:00.000Z');
  // 02:30 does not exist on this night.
  expect(zonedTime('2027-03-14', '02:30', 'America/New_York').toISOString()).toMatch(/^2027-03-14T0[67]:30/);
  expect(zonedTime('2027-03-14', '09:00', 'America/New_York').toISOString()).toBe('2027-03-14T13:00:00.000Z');
});

describe('who can schedule', () => {
  it('needs an account, while everything else does not', async () => {
    const g = await greeting();
    await http().post('/api/v1/me/schedules').send(plan(g.token)).expect(401);
    await http().get('/api/v1/me/schedules').expect(401);
    await http().get(`/api/v1/greetings/${g.token}`).expect(200);
    await http().post(`/api/v1/greetings/${g.token}/forward`).send({ senderName: 'Bala' }).expect(201);
  });
  it('keeps the plans of different people apart', async () => {
    const [a, b] = [await person(), await person()];
    const g = await greeting();
    const { body } = await a.agent.post('/api/v1/me/schedules').send(plan(g.token)).expect(201);
    expect((await b.agent.get('/api/v1/me/schedules')).body.items).toEqual([]);
    await b.agent.delete(`/api/v1/me/schedules/${body.id}`).expect(404);
    await b.agent.patch(`/api/v1/me/schedules/${body.id}`).send({ date: day(4), time: '10:00', timezone: 'UTC' }).expect(404);
    await b.agent.post(`/api/v1/me/schedules/${body.id}/done`).expect(404);
    await b.agent.get(`/api/v1/me/schedules/${body.id}/reminder.ics`).expect(404);
  });
  it('sends email to others only after the own address is confirmed', async () => {
    const a = await person(false);
    const g = await greeting();
    const email = { channel: 'EMAIL', email: 'ravi@friends.test' };
    expect((await a.agent.post('/api/v1/me/schedules').send(plan(g.token, email)).expect(403)).body.error.code).toBe('unverified');
    const link = inbox.find((m) => m.to.includes(a.email))!.text.match(/\/api\/v1\/auth\/verify\?[^\s"<]+/)![0];
    expect((await http().get(link.replace(/s=.{5}/, 's=AAAAA'))).headers.location).toBe('/account?email=expired');
    expect((await http().get(link)).headers.location).toBe('/account?email=confirmed');
    await a.agent.post('/api/v1/me/schedules').send(plan(g.token, email)).expect(201);
  });
});

describe('planning', () => {
  it('refuses times that have passed, unknown zones and dates after the link ends', async () => {
    const a = await person();
    const g = await greeting({ expiryDays: 7 });
    const bad = async (over: object) => (await a.agent.post('/api/v1/me/schedules').send(plan(g.token, over)).expect(400)).body.error.fields;
    expect(await bad({ date: day(-1) })).toHaveProperty('time');
    expect(await bad({ date: day(9) })).toHaveProperty('date');
    expect(await bad({ timezone: 'Mars/Base' })).toHaveProperty('timezone');
    expect(await bad({ time: '25:00' })).toHaveProperty('time');
    expect(await bad({ channel: 'EMAIL' })).toHaveProperty('email');
    expect(await bad({ channel: 'EMAIL', email: 'a@b.test, c@d.test' })).toHaveProperty('email');
  });
  it('sends nothing before the time, and can be moved or cancelled', async () => {
    const a = await person();
    const g = await greeting();
    const { body } = await a.agent.post('/api/v1/me/schedules').send(plan(g.token, { channel: 'EMAIL', email: 'ravi@friends.test' })).expect(201);
    expect(body.sendAt).toBe(`${day(3)}T03:30:00.000Z`);
    inbox.length = 0;
    await runDue();
    await runDue(new Date(new Date(body.sendAt).getTime() - 1000));
    expect(inbox).toEqual([]);
    const moved = await a.agent.patch(`/api/v1/me/schedules/${body.id}`).send({ date: day(20), time: '18:15', timezone: 'Asia/Kolkata' }).expect(200);
    expect(moved.body.sendAt).toBe(`${day(20)}T12:45:00.000Z`);
    await runDue(later());
    expect(inbox).toEqual([]);
    await a.agent.delete(`/api/v1/me/schedules/${body.id}`).expect(204);
    await runDue(new Date(Date.now() + 30 * 86_400_000));
    expect(inbox).toEqual([]);
    expect(await stored(body.id)).toMatchObject({ status: 'CANCELLED', recipientEmail: null });
  });
  it('gives a calendar file with an alarm at the exact time', async () => {
    const a = await person();
    const { body } = await a.agent.post('/api/v1/me/schedules').send(plan((await greeting()).token)).expect(201);
    const { text } = await a.agent.get(`/api/v1/me/schedules/${body.id}/reminder.ics`).expect(200);
    expect(text).toContain(`DTSTART:${day(3).replaceAll('-', '')}T033000Z`);
    expect(text).toContain('BEGIN:VALARM');
  });
});

describe('delivery', () => {
  const email = async (to = 'ravi@friends.test') => {
    const a = await person();
    const g = await greeting({ message: 'Lamps & <b>sweets</b>' });
    const { body } = await a.agent.post('/api/v1/me/schedules').send(plan(g.token, { channel: 'EMAIL', email: to })).expect(201);
    inbox.length = 0;
    return { a, g, id: body.id as string };
  };
  it('emails the card once, even when two servers look at the same moment', async () => {
    const { a, g, id } = await email();
    await Promise.all([runDue(later()), runDue(later()), runDue(later())]);
    const mail = inbox.filter((m) => m.to.includes('ravi@friends.test'));
    expect(mail).toHaveLength(1);
    expect(mail[0]!.text).toContain(`/g/${g.token}`);
    expect(mail[0]!.text.split('text/html')[1]).not.toContain('<b>sweets');
    // The address of the sender's account is not passed on.
    expect(mail[0]!.text).not.toContain(a.email);
    expect(await stored(id)).toMatchObject({ status: 'SENT', recipientEmail: null });
  });
  it('reminds the sender and waits until they have sent it', async () => {
    const a = await person();
    const g = await greeting();
    const { body } = await a.agent.post('/api/v1/me/schedules').send(plan(g.token)).expect(201);
    inbox.length = 0;
    await runDue(later());
    expect(inbox.map((m) => m.to)).toEqual([[a.email]]);
    expect((await a.agent.get('/api/v1/me/schedules')).body.items[0]).toMatchObject({ status: 'READY', recipientName: 'Ravi' });
    await runDue(later());
    expect(inbox).toHaveLength(1);
    // Exactly at the chosen minute, whatever the time zone of the server.
    const next = (await a.agent.post('/api/v1/me/schedules').send(plan(g.token)).expect(201)).body;
    expect(await runDue(new Date(new Date(next.sendAt).getTime() - 1))).toBe(0);
    expect(await runDue(new Date(next.sendAt))).toBe(1);
    await a.agent.post(`/api/v1/me/schedules/${body.id}/done`).expect(204);
    expect((await stored(body.id)).status).toBe('SENT');
  });
  it('tries again when the mail server is busy, and stops when it says no', async () => {
    const { id } = await email();
    refuse = 451;
    await runDue(later());
    expect(await stored(id)).toMatchObject({ status: 'PENDING', attempts: 1 });
    refuse = null;
    await runDue(new Date(later().getTime() + 120_000));
    expect((await stored(id)).status).toBe('SENT');
    const other = await email();
    refuse = 550;
    await runDue(later());
    expect(await stored(other.id)).toMatchObject({ status: 'FAILED', recipientEmail: null });
  });
  it('does not send a card that was removed', async () => {
    const { g, id } = await email();
    await http().delete(`/api/v1/greetings/${g.token}/manage`).set('x-manage-token', g.manageToken).expect(204);
    await runDue(later());
    expect(inbox).toEqual([]);
    expect((await stored(id)).status).toBe('FAILED');
  });
  it('respects people who say no to email', async () => {
    const { a, g, id } = await email('asha@friends.test');
    await runDue(later());
    const stop = inbox[0]!.text.match(/\/api\/v1\/email\/stop\/[^\s"<>]+/)![0];
    const waiting = (await a.agent.post('/api/v1/me/schedules').send(plan(g.token, { channel: 'EMAIL', email: 'asha@friends.test' })).expect(201)).body;
    await http().post(`${stop.slice(0, -4)}AAAA`).expect(404);
    await http().get(stop).expect(200);
    expect((await stored(waiting.id)).status).toBe('PENDING');
    await http().post(stop).expect(200);
    expect(await stored(waiting.id)).toMatchObject({ status: 'FAILED', recipientEmail: null });
    await a.agent.post('/api/v1/me/schedules').send(plan(g.token, { channel: 'EMAIL', email: 'Asha@friends.test' })).expect(400);
    expect((await stored(id)).recipientEmail).toBeNull();
  });
  it('stops when the account is banned or deleted', async () => {
    const one = await email();
    await (await owner()).post(`/api/v1/admin/users/${one.a.id}/status`).send({ status: 'BANNED' }).expect((r) => expect(r.status).toBeLessThan(300));
    const two = await email();
    await two.a.agent.delete('/api/v1/me').expect(204);
    await runDue(later());
    expect(inbox).toEqual([]);
    expect(await db.scheduledWish.findUnique({ where: { id: two.id } })).toBeNull();
  });
  it('limits emails per day', async () => {
    const a = await person();
    const g = await greeting();
    for (let i = 0; i < 20; i++) await a.agent.post('/api/v1/me/schedules').send(plan(g.token, { channel: 'EMAIL', email: `f${i}@friends.test` })).expect(201);
    await a.agent.post('/api/v1/me/schedules').send(plan(g.token, { channel: 'EMAIL', email: 'f21@friends.test' })).expect(429);
    await a.agent.post('/api/v1/me/schedules').send(plan(g.token)).expect(201);
  });
});

it('tests reminders only for signed-in people', async () => {
  await http().post('/api/v1/me/devices/test').expect(401);
  expect((await (await person()).agent.post('/api/v1/me/devices/test').expect(200)).body).toEqual({ reached: 0 });
});

it('accepts only the notification services of browsers', () => {
  for (const ok of ['https://fcm.googleapis.com/fcm/send/abc', 'https://updates.push.services.mozilla.com/wpush/v2/x', 'https://web.push.apple.com/x', 'https://sg2p.notify.windows.com/w/?t=1']) expect(isPushService(ok)).toBe(true);
  for (const no of ['http://fcm.googleapis.com/x', 'https://127.0.0.1/x', 'https://fcm.googleapis.com.evil.test/x', 'https://fcm.googleapis.com:8443/x', 'https://evilpush.apple.com/x', 'nonsense']) expect(isPushService(no)).toBe(false);
});

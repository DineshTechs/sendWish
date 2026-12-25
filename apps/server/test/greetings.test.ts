import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { db } from '../src/lib/db';
import { cleanUp } from '../src/modules/maintenance';
import { card, http } from './helpers';

const create = async (over: object = {}) => (await http().post('/api/v1/greetings').send(card(over)).expect(201)).body as { token: string; url: string; manageToken: string };
const view = async (token: string) => (await http().get(`/api/v1/greetings/${token}`).expect(200)).body;
const forward = async (token: string, body: object) => (await http().post(`/api/v1/greetings/${token}/forward`).send(body).expect(201)).body as { token: string; url: string; manageToken: string };

describe('the A, B, C story', () => {
  it('keeps every link independent and changes only the sender details', async () => {
    const a = await create({ senderName: 'User A', senderPhone: '+91 98765 43210', showPhone: true, recipientName: 'User B' });
    const seenByB = await view(a.token);
    expect(seenByB).toMatchObject({ senderName: 'User A', senderPhone: '+919876543210', recipientName: 'User B' });

    const b = await forward(a.token, { senderName: 'User B', senderPhone: '9123456780', showPhone: true });
    expect(b.token).not.toBe(a.token);
    const seenByC = await view(b.token);
    expect(seenByC).toMatchObject({ senderName: 'User B', senderPhone: '9123456780', recipientName: null });
    expect(JSON.stringify(seenByC)).not.toContain('User A');
    expect(JSON.stringify(seenByC)).not.toContain('9876543210');

    const c = await forward(b.token, { senderName: 'User C', recipientName: 'User D' });
    const seenByD = await view(c.token);
    expect(seenByD).toMatchObject({ senderName: 'User C', senderPhone: null, recipientName: 'User D' });

    for (const key of ['title', 'message', 'design', 'lang', 'festival', 'template']) {
      expect(seenByC[key]).toEqual(seenByB[key]);
      expect(seenByD[key]).toEqual(seenByB[key]);
    }
    expect(await view(a.token)).toEqual(seenByB);
    expect(await view(b.token)).toEqual(seenByC);
  });

  it('follows a chain of 25 forwards', async () => {
    const first = await create();
    const tokens = [first.token];
    for (let i = 1; i <= 25; i++) tokens.push((await forward(tokens.at(-1)!, { senderName: `Person ${i}` })).token);
    expect(new Set(tokens).size).toBe(26);
    expect((await view(tokens.at(-1)!)).senderName).toBe('Person 25');
    expect((await view(tokens[0]!)).senderName).toBe('Anita');
    const last = await db.greetingLink.findUniqueOrThrow({ where: { token: tokens.at(-1)! } });
    const root = await db.greetingLink.findUniqueOrThrow({ where: { token: tokens[0]! } });
    expect(last.depth).toBe(25);
    expect(last.rootId).toBe(root.id);
  });

  it('gives different links to many people who forward at the same moment', async () => {
    const a = await create();
    const made = await Promise.all(Array.from({ length: 20 }, (_, i) => forward(a.token, { senderName: `Friend ${i}` })));
    expect(new Set(made.map((m) => m.token)).size).toBe(20);
    expect((await view(made[7]!.token)).senderName).toBe('Friend 7');
  });

  it('ignores attempts to change the card while forwarding', async () => {
    const a = await create();
    const b = await forward(a.token, { senderName: 'Mallory', message: 'Changed', title: 'Changed', festival: 'holi', design: { palette: 'rani' }, token: a.token });
    expect(await view(b.token)).toMatchObject({ title: 'Happy Diwali', message: 'May every lamp bring you peace.', festival: { slug: 'diwali' } });
    expect((await view(a.token)).senderName).toBe('Anita');
  });
});

describe('phone privacy', () => {
  it('does not store a number that is not shown', async () => {
    const a = await create({ senderPhone: '9876543210', showPhone: false });
    expect((await view(a.token)).senderPhone).toBeNull();
    expect((await db.greetingLink.findUniqueOrThrow({ where: { token: a.token } })).senderPhone).toBeNull();
  });
  it('drops the previous number when only the name was changed', async () => {
    const a = await create({ senderPhone: '9876543210', showPhone: true });
    const b = await forward(a.token, { senderName: 'Bala', senderPhone: '9876543210', showPhone: true });
    expect((await view(b.token)).senderPhone).toBeNull();
  });
  it('works without a number and rejects a wrong one', async () => {
    await create();
    const r = await http().post('/api/v1/greetings').send(card({ senderPhone: 'call me' })).expect(400);
    expect(r.body.error.fields.senderPhone).toMatch(/valid phone/);
  });
});

describe('input checks', () => {
  it.each([
    ['no name', { senderName: ' ' }, 'senderName'], ['long name', { senderName: 'x'.repeat(61) }, 'senderName'], ['link in message', { message: 'Win now https://spam.example' }, 'message'], ['link in name', { senderName: 'www.spam.com' }, 'senderName'],
    ['empty message', { message: '' }, 'message'], ['long message', { message: 'a'.repeat(701) }, 'message'], ['odd colour', { design: { ...card().design, textColour: 'red;}' } }, 'design.textColour'], ['unknown language', { lang: 'xx' }, 'lang'], ['odd expiry', { expiryDays: 5 }, 'expiryDays'],
  ])('refuses %s', async (_name, over, field) => {
    const r = await http().post('/api/v1/greetings').send(card(over)).expect(400);
    expect(r.body.error.fields).toHaveProperty(field);
  });
  it('refuses unknown festivals, templates and photos', async () => {
    await http().post('/api/v1/greetings').send(card({ festival: 'nope' })).expect(404);
    await http().post('/api/v1/greetings').send(card({ template: 'nope' })).expect(404);
    await http().post('/api/v1/greetings').send(card({ photoId: crypto.randomUUID() })).expect(404);
  });
  it('keeps text as text and removes invisible direction characters', async () => {
    const a = await create({ message: '<script>alert(1)</script> \u202Ehello', senderName: "O'Brien; DROP TABLE" });
    expect(await view(a.token)).toMatchObject({ message: '<script>alert(1)</script> hello', senderName: "O'Brien; DROP TABLE" });
  });
  it('answers unknown and malformed links with 404', async () => {
    await http().get('/api/v1/greetings/AAAAAAAAAAAAAAAAAAAAAA').expect(404);
    await http().get('/api/v1/greetings/..%2F..%2Fetc').expect(404);
    await http().post('/api/v1/greetings').set('content-type', 'application/json').send('{bad').expect(400);
  });
  it('refuses posts from other websites', async () => {
    await http().post('/api/v1/greetings').set('origin', 'https://evil.example').send(card()).expect(403);
    await http().post('/api/v1/greetings').set('sec-fetch-site', 'cross-site').send(card()).expect(403);
  });
  it('limits how fast one visitor can create greetings', async () => {
    const codes: number[] = [];
    for (let i = 0; i < 32; i++) codes.push((await http().post('/api/v1/greetings').set('x-test-limits', 'on').send(card())).status);
    expect(codes.slice(0, 30).every((c) => c === 201)).toBe(true);
    expect(codes.slice(30)).toEqual([429, 429]);
  });
});

describe('manage, expire and report', () => {
  it('takes down one link and leaves forwarded copies alone', async () => {
    const a = await create({ senderPhone: '9876543210', showPhone: true });
    const b = await forward(a.token, { senderName: 'Bala' });
    await http().delete(`/api/v1/greetings/${a.token}/manage`).set('x-manage-token', b.manageToken).expect(404);
    await http().delete(`/api/v1/greetings/${a.token}/manage`).expect(404);
    await http().delete(`/api/v1/greetings/${a.token}/manage`).set('x-manage-token', a.manageToken).expect(204);
    await http().get(`/api/v1/greetings/${a.token}`).expect(410);
    await http().post(`/api/v1/greetings/${a.token}/forward`).send({ senderName: 'Late' }).expect(410);
    await http().get(`/og/greeting/${a.token}.jpg`).expect(410);
    expect((await db.greetingLink.findUniqueOrThrow({ where: { token: a.token } })).senderPhone).toBeNull();
    await view(b.token);
  });
  it('stops working after its end date, and forwards keep that date', async () => {
    const a = await create({ expiryDays: 7 });
    const b = await forward(a.token, { senderName: 'Bala' });
    expect((await view(b.token)).expiresAt).toBe((await view(a.token)).expiresAt);
    await db.greetingLink.update({ where: { token: a.token }, data: { expiresAt: new Date(Date.now() - 1000) } });
    await http().get(`/api/v1/greetings/${a.token}`).expect(410);
    const info = await http().get(`/api/v1/greetings/${a.token}/manage`).set('x-manage-token', a.manageToken).expect(200);
    expect(info.body).toMatchObject({ status: 'EXPIRED', forwards: 1 });
  });
  it('counts views and shares without storing who they were', async () => {
    const a = await create();
    await http().post(`/api/v1/greetings/${a.token}/view`).expect(204);
    await http().post(`/api/v1/greetings/${a.token}/view`).expect(204);
    await http().post(`/api/v1/greetings/${a.token}/share`).send({ channel: 'whatsapp' }).expect(204);
    await http().post(`/api/v1/greetings/${a.token}/share`).send({ channel: 'pigeon' }).expect(400);
    const info = await http().get(`/api/v1/greetings/${a.token}/manage`).set('x-manage-token', a.manageToken).expect(200);
    expect(info.body).toMatchObject({ views: 2, shares: 1, forwards: 0 });
    expect(JSON.stringify(info.body)).not.toContain('Hash');
  });
  it('never sends internal fields', async () => {
    const a = await create();
    expect(Object.keys(await view(a.token)).sort()).toEqual(['backgroundUrl', 'createdAt', 'design', 'expiresAt', 'festival', 'lang', 'message', 'photoUrl', 'recipientName', 'senderName', 'senderPhone', 'template', 'title', 'token'].sort());
  });
});

describe('pictures', () => {
  it('makes a preview, a card, a PDF and a QR code', async () => {
    const a = await create({ recipientName: 'Meera', message: 'Wishing you light, laughter and a very full plate. 🪔' });
    const og = await http().get(`/og/greeting/${a.token}.jpg`).expect(200);
    expect(og.headers['content-type']).toBe('image/jpeg');
    expect(await sharp(og.body).metadata()).toMatchObject({ width: 1200, height: 630 });
    expect(og.body.length).toBeLessThan(300_000);
    expect(await sharp((await http().get(`/api/v1/greetings/${a.token}/card.png`).expect(200)).body).metadata()).toMatchObject({ width: 1080, height: 1350, format: 'png' });
    const pdf = await http().get(`/api/v1/greetings/${a.token}/card.pdf`).buffer(true).parse((res, cb) => { const c: Buffer[] = []; res.on('data', (d) => c.push(d)); res.on('end', () => cb(null, Buffer.concat(c))); }).expect(200);
    expect(pdf.body.subarray(0, 5).toString()).toBe('%PDF-');
    expect((await http().get(`/api/v1/greetings/${a.token}/qr.svg`).expect(200)).body.toString()).toContain('<svg');
  });
  it('re-encodes photos, strips their location and refuses other files', async () => {
    const source = await sharp({ create: { width: 1600, height: 1200, channels: 3, background: '#c33' } }).withExif({ IFD0: { Copyright: 'secret-place' } }).jpeg().toBuffer();
    const r = await http().post('/api/v1/media/photos').attach('file', source, 'me.jpg').expect(201);
    const stored = await http().get(r.body.url).expect(200);
    const meta = await sharp(stored.body).metadata();
    expect(meta).toMatchObject({ format: 'webp', width: 900 });
    expect(meta.exif).toBeUndefined();
    const a = await create({ photoId: r.body.id });
    const b = await forward(a.token, { senderName: 'Bala' });
    expect((await view(b.token)).photoUrl).toBe(r.body.url);
    await http().post('/api/v1/media/photos').attach('file', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'), 'x.svg').expect(400);
    await http().post('/api/v1/media/photos').attach('file', Buffer.from('hello'), 'x.jpg').expect(400);

    const unused = await http().post('/api/v1/media/photos').attach('file', source, 'other.jpg').expect(201);
    await db.uploadedMedia.updateMany({ data: { createdAt: new Date(Date.now() - 3 * 86_400_000) } });
    await cleanUp();
    await http().get(unused.body.url).expect(404);
    await http().get(r.body.url).expect(200);
  });
});

it('removes the spam code after two days', async () => {
  const a = await create();
  await db.greetingLink.update({ where: { token: a.token }, data: { createdAt: new Date(Date.now() - 3 * 86_400_000) } });
  await cleanUp();
  expect((await db.greetingLink.findUniqueOrThrow({ where: { token: a.token } })).creatorHash).toBeNull();

});

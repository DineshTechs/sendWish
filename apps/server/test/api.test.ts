import { afterAll, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { clearCache } from '../src/lib/cache';
import { config } from '../src/lib/config';
import { db } from '../src/lib/db';
import { isPrivateAddress } from '../src/modules/maintenance';
import { app, card, http, owner, signedIn } from './helpers';

const get = async (path: string) => (await http().get(`/api/v1${path}`).expect(200)).body;
const stamp = Date.now().toString(36);

describe('festivals and calendar', () => {
  it('finds the published Diwali and Holi dates', async () => {
    const days = async (year: number) => new Map((await get(`/calendar?year=${year}`)).items.map((i: any) => [i.festival.slug, i.date]));
    const y2025 = await days(2025);
    expect(y2025.get('diwali')).toBe('2025-10-20');
    expect(y2025.get('holi')).toBe('2025-03-14');
    expect((await days(2026)).get('diwali')).toBe('2026-11-08');
  });
  it('filters by month, tradition, words and country', async () => {
    const dec = await get('/calendar?year=2026&month=12');
    expect(dec).toMatchObject({ from: '2026-12-01', to: '2026-12-31' });
    expect(dec.items.map((i: any) => i.festival.slug)).toContain('christmas');
    expect((await get('/calendar?year=2026&category=islamic')).items.every((i: any) => !['diwali', 'christmas'].includes(i.festival.slug))).toBe(true);
    expect((await get('/calendar?year=2026&q=deepavali')).items.map((i: any) => i.festival.slug)).toContain('diwali');
    expect((await get('/calendar?year=2026&country=US')).items.map((i: any) => i.festival.slug)).not.toContain('onam');
    await http().get('/api/v1/calendar?year=99999').expect(400);
    await http().get('/api/v1/calendar?month=13').expect(400);
  });
  it('uses the visitor\'s own time zone for "today"', async () => {
    const [a, b] = await Promise.all([get('/calendar?range=today&tz=Pacific/Kiritimati'), get('/calendar?range=today&tz=Pacific/Pago_Pago')]);
    expect(Date.parse(a.today) - Date.parse(b.today)).toBeGreaterThanOrEqual(86_400_000);
    expect((await get('/calendar?range=today&tz=Mars/Base')).today).toBe((await get('/calendar?range=today&tz=Asia/Kolkata')).today);
  });
  it('gives a full festival page with sources', async () => {
    const f = await get('/festivals/diwali');
    expect(f.sections.length).toBeGreaterThan(6);
    expect(f.sources.length).toBeGreaterThan(0);
    expect(f.upcoming.length).toBeGreaterThanOrEqual(5);
    expect((await get('/festivals/diwali?lang=hi')).name).toBe('दीपावली');
    await http().get('/api/v1/festivals/nope').expect(404);
  });
  it('exports calendar files', async () => {
    const one = await http().get('/api/v1/festivals/diwali.ics?remind=1').expect(200);
    expect(one.headers['content-type']).toContain('text/calendar');
    expect(one.text).toContain('BEGIN:VALARM');
    expect((await http().get('/api/v1/calendar.ics?year=2026').expect(200)).text.match(/BEGIN:VEVENT/g)!.length).toBeGreaterThan(40);
  });
  it('fills every part of the homepage', async () => {
    const h = await get('/home');
    expect(h.upcoming).toHaveLength(8);
    expect(h.popular).toHaveLength(8);
    expect(h.templates.length).toBeGreaterThan(5);
    expect(h.stories).toHaveLength(3);
    for (const k of ['latest', 'short', 'emotional', 'funny', 'shared']) expect(h.messages[k].length).toBe(4);
    expect(h.daily.text.length).toBeGreaterThan(5);
  });
});

describe('library', () => {
  it('filters, pages and sorts messages without repeats', async () => {
    const one = await get('/wishes?festival=diwali&wishLang=en');
    expect(one.total).toBeGreaterThanOrEqual(15);
    const a = await get('/wishes?page=1');
    const b = await get('/wishes?page=2');
    expect(new Set([...a.items, ...b.items].map((w: any) => w.id)).size).toBe(48);
    expect((await get('/wishes?category=funny,friends')).items.every((w: any) => ['funny', 'friends'].every((s) => w.categories.some((c: any) => c.slug === s)))).toBe(true);
    expect((await get('/wishes?q=%25%27%3B--')).total).toBe(0);
  });
  it('has at least 20 messages and 5 templates for every major festival', async () => {
    for (const f of (await get('/festivals')).items.filter((x: any) => x.isMajor)) {
      expect((await get(`/wishes?festival=${f.slug}`)).total, f.slug).toBeGreaterThanOrEqual(20);
      expect((await get(`/templates?festival=${f.slug}`)).total, f.slug).toBeGreaterThanOrEqual(5);
    }
  });
  it('gives a random message, related ones and counts copies', async () => {
    const w = await get('/wishes/random?festival=holi');
    expect(w.festival.slug).toBe('holi');
    expect((await get(`/wishes/${w.id}/related`)).items.every((r: any) => r.id !== w.id)).toBe(true);
    await http().post(`/api/v1/wishes/${w.id}/events`).send({ type: 'copy' }).expect(204);
    expect((await get(`/wishes?ids=${w.id}`)).items[0].uses).toBe(w.uses + 1);
  });
  it('shows the nearest occasions first', async () => {
    const page = await get('/wishes/by-date?lang=hi&tz=Asia/Kolkata');
    const dates = page.items.map((g: any) => g.festival.next?.date).filter(Boolean);
    expect(dates.length).toBeGreaterThan(5);
    expect(dates).toEqual([...dates].sort());
    for (const g of page.items) expect(g.wishes.length).toBeGreaterThan(0);
  });
  it('draws festival and calendar pictures', async () => {
    for (const path of ['/images/diwali-wishes.jpg', '/images/ta/diwali-wishes-1.jpg', '/images/chocolate-day-wishes.jpg', '/og/calendar/2027.jpg', '/og/calendar/2027/2.jpg']) {
      const r = await http().get(path).expect(200);
      expect(r.headers['content-type']).toBe('image/jpeg');
    }
    await http().get('/images/nope-wishes.jpg').expect(404);
    await http().get('/og/calendar/2027/13.jpg').expect(404);
  }, 60_000);
  it('resolves wish addresses and searches everything', async () => {
    expect(await get('/resolve?path=/wishes/diwali-wishes')).toEqual({ type: 'wishes', slug: 'diwali' });
    expect(await get('/resolve?path=/birthday-wishes')).toEqual({ type: 'wishes', slug: 'birthday' });
    expect(await get('/resolve?path=/privacy')).toEqual({ type: 'page', slug: 'privacy' });
    await http().get('/api/v1/resolve?path=/nothing').expect(404);
    const s = await get('/search?q=diwali');
    expect(s.festivals[0].slug).toBe('diwali');
    expect(s.wishes.total).toBeGreaterThan(0);
  });
  it('lists the site map without private pages', async () => {
    const map = (await http().get('/sitemap.xml').expect(200)).text;
    expect(map).toContain('/festivals/diwali</loc>');
    expect(map).toContain('/wishes/holi-messages</loc>');
    expect(map).not.toMatch(/<loc>[^<]*(\/g\/|\/manage\/|admin)/);
    // Every language has its own entry, and each entry names all the others.
    const entry = (path: string) => map.split('\n').find((l) => l.includes(`${path}</loc>`)) ?? '';
    for (const lang of ['hi', 'bn', 'pa', 'gu', 'mr', 'ta', 'te', 'kn', 'ml', 'or', 'ur']) {
      expect(entry(`/${lang}/festivals/diwali`)).toContain(`/images/${lang}/diwali-wishes.jpg`);
      expect(entry('/festivals/diwali')).toContain(`hreflang="${lang}"`);
      expect(entry(`/${lang}/wishes/diwali-wishes`)).toContain('hreflang="x-default"');
    }
    const year = new Date().getUTCFullYear();
    expect(entry(`/festival-calendar/${year}`)).toBeTruthy();
    expect(entry(`/hi/festival-calendar/${year + 1}/february`)).toBeTruthy();
    // A page whose main text exists only in English is not offered in other languages.
    expect(entry('/articles/how-to-write-a-wish')).toBeTruthy();
    expect(entry('/ur/articles/how-to-write-a-wish')).toBe('');
    expect(entry('/ur/festivals/boxing-day')).toBeTruthy();
    expect((await http().get('/robots.txt').expect(200)).text).toContain('Disallow: /admin');
  });
});

describe('accounts', () => {
  const email = `user-${stamp}@sendwish.test`;
  it('signs up, keeps favourites and designs, and deletes the account', async () => {
    const agent = request.agent(app);
    const r = await agent.post('/api/v1/auth/signup').send({ name: 'Ravi', email: email.toUpperCase(), password: 'long enough pw' }).expect(201);
    expect(r.body).toMatchObject({ email, role: null, permissions: [] });
    expect(r.headers['set-cookie']![0]).toMatch(/HttpOnly/);
    await http().post('/api/v1/auth/signup').send({ name: 'Ravi', email, password: 'long enough pw' }).expect(409);
    const w = await get('/wishes/random');
    await agent.put(`/api/v1/me/favorites/wish/${w.id}`).expect(204);
    await agent.put(`/api/v1/me/favorites/wish/${w.id}`).expect(204);
    await agent.put('/api/v1/me/favorites/template/diwali-premium').expect(204);
    await agent.put('/api/v1/me/favorites/template/nope').expect(404);
    expect((await agent.get('/api/v1/me/favorites').expect(200)).body).toEqual({ wishes: [w.id], templates: ['diwali-premium'], greetings: [] });
    const { festival, title, message, lang, design } = card();
    await agent.post('/api/v1/me/designs').send({ name: 'Mine', festival, title, message, lang, design }).expect(201);
    expect((await agent.get('/api/v1/me/designs')).body.items).toHaveLength(1);
    await agent.put('/api/v1/me').send({ name: 'Ravi K', senderName: 'Ravi & family', senderPhone: '' }).expect(200);
    const g = (await agent.post('/api/v1/greetings').send(card()).expect(201)).body;
    expect((await agent.get('/api/v1/me/greetings')).body.items[0].token).toBe(g.token);
    await agent.post('/api/v1/me/password').send({ current: 'wrong', password: 'another long pw' }).expect(400);
    await agent.post('/api/v1/me/password').send({ current: 'long enough pw', password: 'another long pw' }).expect(204);
    await http().post('/api/v1/auth/signin').send({ email, password: 'long enough pw' }).expect(401);
    await agent.delete('/api/v1/me?greetings=1').expect(204);
    await http().get(`/api/v1/greetings/${g.token}`).expect(410);
    expect((await agent.get('/api/v1/auth/me')).body.user).toBeNull();
  });
  it('protects private addresses and slows down guessing', async () => {
    await http().get('/api/v1/me/greetings').expect(401);
    const codes: number[] = [];
    for (let i = 0; i < 22; i++) codes.push((await http().post('/api/v1/auth/signin').set('x-test-limits', 'on').send({ email: 'owner@sendwish.test', password: 'nope' })).status);
    expect(codes[0]).toBe(401);
    expect(codes.at(-1)).toBe(429);
  });
});

describe('admin', () => {
  it('is closed to visitors and ordinary accounts', async () => {
    for (const p of ['dashboard', 'festivals', 'wishes', 'reports', 'users', 'settings', 'activity']) await http().get(`/api/v1/admin/${p}`).expect(401);
    const agent = request.agent(app);
    await agent.post('/api/v1/auth/signup').send({ name: 'Plain', email: `plain-${stamp}@sendwish.test`, password: 'long enough pw' }).expect(201);
    await agent.get('/api/v1/admin/dashboard').expect(403);
  });
  it('gives each role only its own tools', async () => {
    const boss = await owner();
    const make = async (role: string) => {
      const email = `${role}-${stamp}@sendwish.test`.replace('_', '-');
      await boss.post('/api/v1/admin/users').send({ name: role, email, password: 'long enough pw', role }).expect(201);
      return signedIn(email, 'long enough pw');
    };
    const manager = await make('content_manager');
    await manager.get('/api/v1/admin/wishes').expect(200);
    await manager.get('/api/v1/admin/users').expect(403);
    await manager.post('/api/v1/admin/festivals').send({}).expect(403);
    const editor = await make('editor');
    await editor.get('/api/v1/admin/festivals').expect(200);
    await editor.put('/api/v1/admin/settings').send({}).expect(403);
    const adminUser = await make('admin');
    const target = await db.user.findFirstOrThrow({ where: { role: { key: 'editor' } } });
    await adminUser.post(`/api/v1/admin/users/${target.id}/status`).send({ status: 'BANNED' }).expect(403);
    await adminUser.post(`/api/v1/admin/users/${target.id}/role`).send({ role: 'super_admin' }).expect(403);
    await boss.post(`/api/v1/admin/users/${target.id}/status`).send({ status: 'BANNED' }).expect(200);
    await db.user.updateMany({ where: { email: `editor-${stamp}@sendwish.test` }, data: { status: 'BANNED' } });
    await db.session.count();
    expect((await editor.get('/api/v1/admin/festivals')).status).toBe(401);
  });
  it('adds a festival, corrects its date and shows it at once', async () => {
    const boss = await owner();
    const slug = `test-mela-${stamp}`;
    const body = { slug, name: 'Test Mela', kind: 'FESTIVAL', category: 'harvest', greeting: 'Happy Mela', summary: 'A test.', calendarSystem: 'GREGORIAN', dateRule: { type: 'fixed', month: 5, day: 10 }, scene: 'lights', palette: 'marigold', wishesPath: `/wishes/${slug}`, isPublished: true };
    await boss.post('/api/v1/admin/festivals').send({ ...body, reviewStatus: 'REVIEWED' }).expect(400);
    const { id } = (await boss.post('/api/v1/admin/festivals').send(body).expect(201)).body;
    await boss.post('/api/v1/admin/festivals').send(body).expect(409);
    expect((await get('/calendar?year=2030&q=Test Mela')).items[0].date).toBe('2030-05-10');
    await boss.put(`/api/v1/admin/festivals/${id}`).send({ ...body, dates: [{ date: '2030-05-12', region: '', source: 'Gazette' }, { date: '2030-05-11', region: 'IN-KL', source: 'State list' }] }).expect(200);
    expect((await get('/calendar?year=2030&q=Test Mela')).items[0]).toMatchObject({ date: '2030-05-12', confidence: 'VERIFIED', source: 'Gazette' });
    expect((await get('/calendar?year=2030&q=Test Mela&state=KL')).items[0].date).toBe('2030-05-11');
    const exported = (await boss.get(`/api/v1/admin/festivals/${id}`)).body;
    expect((await boss.post('/api/v1/admin/festivals/import').send({ festivals: [exported] })).body).toEqual({ saved: 1, errors: [] });
    await boss.delete(`/api/v1/admin/festivals/${id}`).expect(204);
    await http().get(`/api/v1/festivals/${slug}`).expect(404);
  });
  it('imports messages in bulk, reports bad rows and skips duplicates', async () => {
    const boss = await owner();
    const csv = `festival,lang,text,categories\ndiwali,en,"A test wish, with ""quotes"" ${stamp}",short friends\ndiwali,en,a TEST wish with quotes ${stamp}!!,short\nnope,en,Something ${stamp},short\ndiwali,en,see www.spam.com ${stamp},short\n`;
    const r = (await boss.post('/api/v1/admin/wishes/import').send({ csv }).expect(200)).body;
    expect(r).toMatchObject({ added: 1, duplicates: 1 });
    expect(r.errors.map((e: any) => e.row)).toEqual([3, 4]);
    const out = (await boss.get('/api/v1/admin/wishes/export').expect(200)).text;
    expect(out).toContain(`A test wish, with ""quotes"" ${stamp}`);
    await db.wish.deleteMany({ where: { text: { contains: stamp } } });
  });
  it('blocks a reported greeting and the whole chain', async () => {
    const boss = await owner();
    const a = (await http().post('/api/v1/greetings').send(card())).body;
    const b = (await http().post(`/api/v1/greetings/${a.token}/forward`).send({ senderName: 'B' })).body;
    await http().post(`/api/v1/greetings/${b.token}/report`).send({ reason: 'abusive', details: 'Rude' }).expect(204);
    const found = (await boss.get('/api/v1/admin/reports')).body.items.find((r: any) => r.greeting.token === b.token);
    await boss.post(`/api/v1/admin/reports/${found.id}`).send({ action: 'blockChain' }).expect(200);
    await http().get(`/api/v1/greetings/${a.token}`).expect(410);
    await http().get(`/api/v1/greetings/${b.token}`).expect(410);
  });
  it('shows statistics, saves settings and records what was done', async () => {
    const boss = await owner();
    await http().post('/api/v1/analytics/visit').send({ visitor: crypto.randomUUID(), path: '/festivals/diwali', lang: 'en' }).expect(204);
    const d = (await boss.get('/api/v1/admin/dashboard')).body;
    expect(d.series).toHaveLength(30);
    expect(d.totals.created).toBeGreaterThan(0);
    expect(d.totals.visitorsToday).toBeGreaterThan(0);
    const s = (await boss.get('/api/v1/admin/settings')).body;
    await boss.put('/api/v1/admin/settings').send({ ...s, tagline: 'Changed' }).expect(200);
    expect((await get('/site')).tagline).toBe('Changed');
    await boss.put('/api/v1/admin/settings').send({ ...s, social: { ...s.social, x: 'javascript:alert(1)' } }).expect(400);
    await boss.put('/api/v1/admin/settings').send(s).expect(200);
    expect((await boss.get('/api/v1/admin/activity')).body.items[0]).toMatchObject({ action: 'update', entityType: 'settings' });
  });
});

describe('search engine settings', () => {
  it('saves codes and page texts, and keeps them when other settings are saved', async () => {
    const boss = await owner();
    const { seo } = (await boss.get('/api/v1/admin/seo').expect(200)).body;
    try {
      const pages = { hi: { '/': { title: 'मेरा शीर्षक', description: '' } } };
      const saved = await boss.put('/api/v1/admin/seo').send({ ...seo, googleVerification: '<meta name="google-site-verification" content="abc_123-X" />', bingVerification: 'B1NG', pages }).expect(200);
      expect(saved.body.seo).toMatchObject({ googleVerification: 'abc_123-X', bingVerification: 'B1NG' });
      const s = (await boss.get('/api/v1/admin/settings')).body;
      await boss.put('/api/v1/admin/settings').send({ ...s, seo: undefined }).expect(200);
      expect(await get('/site?lang=hi')).toMatchObject({ bingVerification: 'B1NG', pageSeo: { '/': { title: 'मेरा शीर्षक' } } });
      expect((await get('/site')).pageSeo).toEqual({});
      await boss.put('/api/v1/admin/seo').send({ ...seo, bingVerification: '"><script>' }).expect(400);
      await boss.put('/api/v1/admin/seo').send({ ...seo, pages: { hi: { '/admin': { title: 'x' } } } }).expect(400);
      await boss.put('/api/v1/admin/seo').send({ ...seo, indexing: false }).expect(200);
      expect((await http().get('/robots.txt')).text).toBe('User-agent: *\nDisallow: /\n');
    } finally {
      await boss.put('/api/v1/admin/seo').send(seo).expect(200);
    }
    await http().get('/api/v1/admin/seo').expect(401);
  });
  it('keeps the Google Analytics ID and says so in the privacy policy', async () => {
    const boss = await owner();
    const { seo } = (await boss.get('/api/v1/admin/seo').expect(200)).body;
    expect((await get('/pages/privacy')).body).not.toContain('Google Analytics');
    try {
      const paste = `<script async src="https://www.googletagmanager.com/gtag/js?id=G-AB12CD34EF"></script>`;
      expect((await boss.put('/api/v1/admin/seo').send({ ...seo, googleAnalytics: paste }).expect(200)).body.seo.googleAnalytics).toBe('G-AB12CD34EF');
      expect((await get('/site')).googleAnalytics).toBe('G-AB12CD34EF');
      expect((await get('/pages/privacy')).body).toContain('## Google Analytics');
      for (const bad of ['UA-12345-1', 'GTM-ABC123', '<script>']) await boss.put('/api/v1/admin/seo').send({ ...seo, googleAnalytics: bad }).expect(400);
    } finally {
      await boss.put('/api/v1/admin/seo').send(seo).expect(200);
    }
    expect((await get('/site')).googleAnalytics).toBe('');
  });
  it('tells Bing about every page once, and later only about changes', async () => {
    const boss = await owner();
    await db.siteSetting.deleteMany({ where: { key: 'seo:indexnow' } });
    await boss.post('/api/v1/admin/seo/indexnow').expect(400); // not a public address
    const url = config.PUBLIC_URL;
    const send = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 202 }));
    try {
      config.PUBLIC_URL = 'https://example.test';
      clearCache();
      const first = (await boss.post('/api/v1/admin/seo/indexnow').expect(200)).body.sent;
      expect(first).toBeGreaterThan(1000);
      const body = JSON.parse(String(send.mock.calls[0]![1]!.body));
      expect(body).toMatchObject({ host: 'example.test', keyLocation: `https://example.test/${body.key}.txt` });
      expect(body.urlList).toHaveLength(first);
      expect((await http().get(`/${body.key}.txt`).expect(200)).text).toBe(body.key);
      await db.siteSetting.update({ where: { key: 'seo:indexnow' }, data: { value: { at: '2999-01-01T00:00:00.000Z', count: first } } });
      expect((await boss.post('/api/v1/admin/seo/indexnow').expect(200)).body.sent).toBe(0);
      send.mockResolvedValue(new Response(null, { status: 403 }));
      await db.siteSetting.deleteMany({ where: { key: 'seo:indexnow' } });
      await boss.post('/api/v1/admin/seo/indexnow').expect(502);
    } finally {
      send.mockRestore();
      config.PUBLIC_URL = url;
      clearCache();
      await db.siteSetting.deleteMany({ where: { key: 'seo:indexnow' } });
    }
  });
});

it('recognises private network addresses', () => {
  for (const ip of ['127.0.0.1', '10.1.2.3', '192.168.1.1', '169.254.169.254', '::1', '::ffff:10.0.0.1', 'fd00::1']) expect(isPrivateAddress(ip), ip).toBe(true);
  for (const ip of ['8.8.8.8', '2606:4700::1111']) expect(isPrivateAddress(ip), ip).toBe(false);
});

afterAll(async () => {
  await db.user.deleteMany({ where: { email: { contains: `-${stamp}@` } } });
});

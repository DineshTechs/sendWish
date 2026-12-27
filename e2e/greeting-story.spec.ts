import { expect, test, type Browser, type Page } from '@playwright/test';

/** Each person uses their own browser profile, as in real life. */
async function person(browser: Browser, info: { project: { use: object } }) {
  const context = await browser.newContext({ ...info.project.use });
  await context.addInitScript(() => localStorage.setItem('sw_consent', '{"answer":"no"}'));
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return { page, errors };
}
const link = (page: Page) => page.getByLabel('Link to the greeting').inputValue();
const card = (page: Page) => page.locator('main .print-card');

test('User A creates, B makes it theirs, C sees B and can repeat', async ({ browser }, info) => {
  const a = await person(browser, info);
  // User A creates a Diwali greeting with a name and a phone number.
  await a.page.goto('/festivals/diwali');
  await a.page.getByRole('link', { name: 'Create a wish' }).first().click();
  await a.page.getByLabel('Your name').fill('Asha Verma');
  await a.page.getByRole('button', { name: 'Choose a card' }).click();
  await a.page.getByText('Traditional', { exact: true }).click();
  await a.page.getByRole('button', { name: 'Message', exact: true }).click();
  await a.page.getByRole('button', { name: 'Surprise me' }).click();
  const message = await a.page.getByLabel('Message', { exact: true }).inputValue();
  expect(message.length).toBeGreaterThan(10);
  await a.page.getByRole('button', { name: /your phone number and more/ }).click();
  await a.page.getByLabel(/Your phone number/).fill('+91 98765 43210');
  await a.page.getByRole('switch', { name: /Show/ }).click();
  await a.page.getByRole('button', { name: 'Create my link' }).click();
  await expect(a.page.getByRole('heading', { level: 1, name: /ready/i })).toBeVisible();
  const linkA = await link(a.page);

  // User B opens it, changes the name and phone, and gets a new link.
  const b = await person(browser, info);
  await b.page.goto(linkA);
  await expect(card(b.page)).toContainText('Asha Verma');
  await expect(card(b.page)).toContainText('+91 98765 43210');
  const designA = await card(b.page).locator('svg').first().innerHTML();
  await b.page.getByRole('button', { name: 'Make this wish yours' }).click();
  const name = b.page.getByLabel('Your name');
  await expect(name).toHaveValue('Asha Verma');
  await expect(b.page.getByLabel(/Your phone number/)).toHaveValue('+91 98765 43210');
  await name.fill('Bilal Khan');
  // A's number leaves with A's name.
  await expect(b.page.getByLabel(/Your phone number/)).toHaveValue('');
  await b.page.getByLabel(/Your phone number/).fill('+91 91234 56789');
  await b.page.getByRole('switch', { name: /Show/ }).click();
  await b.page.getByRole('button', { name: 'Create my link' }).click();
  await expect(b.page.getByRole('dialog').getByText('WhatsApp', { exact: true })).toBeVisible();
  const linkB = await link(b.page);
  expect(linkB).not.toBe(linkA);
  const whatsapp = new URL((await b.page.getByRole('dialog').getByRole('link', { name: 'WhatsApp' }).getAttribute('href'))!);
  expect(whatsapp.searchParams.get('text')).toContain(linkB);
  expect(whatsapp.searchParams.get('text')).toContain('Happy Diwali! 🎆');

  // User C sees B's name, never A's, and can do the same.
  const c = await person(browser, info);
  await c.page.goto(linkB);
  await expect(card(c.page)).toContainText('Bilal Khan');
  await expect(card(c.page)).toContainText('+91 91234 56789');
  await expect(card(c.page)).toContainText(message.slice(0, 30));
  expect(await c.page.content()).not.toContain('Asha Verma');
  expect(await c.page.content()).not.toContain('98765');
  await c.page.getByRole('button', { name: 'Make this wish yours' }).click();
  await c.page.getByLabel('Your name').fill('Chitra Rao');
  await c.page.getByRole('button', { name: 'Create my link' }).click();
  await expect(c.page.getByRole('dialog').getByText('WhatsApp', { exact: true })).toBeVisible();
  const linkC = await link(c.page);
  expect(new Set([linkA, linkB, linkC]).size).toBe(3);

  // All three links keep working on their own, with the same drawing.
  for (const [url, who] of [[linkA, 'Asha Verma'], [linkB, 'Bilal Khan'], [linkC, 'Chitra Rao']] as const) {
    await c.page.goto(url);
    await expect(card(c.page)).toContainText(who);
    await expect(card(c.page)).toContainText(message.slice(0, 30));
  }
  await expect(card(c.page)).not.toContainText('+91');
  const strip = (s: string) => s.replace(/id="[^"]*"|url\([^)]*\)|href="[^"]*"/g, '');
  expect(strip(await card(c.page).locator('svg').first().innerHTML())).toBe(strip(designA));
  expect([...a.errors, ...b.errors, ...c.errors]).toEqual([]);
});

test('a greeting stays readable and in reach on this screen', async ({ page, request }) => {
  const made = await request.post('/api/v1/greetings', { data: { festival: 'eid-ul-fitr', lang: 'en', title: 'Eid Mubarak', message: 'May the moon you waited for bring you everything you prayed for. '.repeat(9).trim(), senderName: 'Farah', showPhone: false, expiryDays: 0, design: { scene: 'crescent', palette: 'emerald', layout: 'card', tone: 'dark', font: 'rozha', animation: 'rise', effect: 'sparkles', opening: 'envelope', textColour: null, background: null, music: true } } });
  expect(made.status(), await made.text()).toBe(201);
  const { token, manageToken } = await made.json();
  await page.goto(`/g/${token}`);
  await page.getByRole('button', { name: /open/i }).click();
  await expect(card(page).getByText('Farah')).toBeVisible();
  for (const n of ['Make this wish yours', 'Forward this greeting', 'Copy link']) await expect(page.getByRole('button', { name: n })).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  // The owner can take it down with the private link.
  await page.goto(`/manage/${token}#${manageToken}`);
  await page.getByRole('button', { name: 'Remove this greeting' }).click();
  await page.getByRole('button', { name: 'Remove it' }).click();
  await expect(page.getByText('Removed', { exact: true })).toBeVisible();
  expect((await request.get(`/g/${token}`)).status()).toBe(410);
});

test('a sound chosen by the sender plays for the recipient and stays after forwarding', async ({ page, request }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/create?festival=holi');
  await page.getByRole('button', { name: 'Colours, sound and photo' }).click();
  await page.screenshot({ path: test.info().outputPath('style.png') });
  // The sounds that suit Holi come first.
  const sound = page.getByRole('group', { name: 'Sound' });
  await expect(sound.locator('label').nth(1)).toHaveText('Holi dhol and splashes');
  await expect(sound.getByLabel('None')).toBeChecked();
  await sound.getByText('Holi dhol and splashes').click();
  await expect(sound.getByLabel('Holi dhol and splashes')).toBeChecked();
  expect(errors).toEqual([]);

  const made = await request.post('/api/v1/greetings', { data: { festival: 'holi', title: 'Happy Holi', message: 'Colours for your whole year.', senderName: 'Meera', lang: 'en', design: { scene: 'colours', palette: 'gulal', layout: 'spread', tone: 'dark', font: 'rozha', animation: 'rise', effect: 'none', opening: 'none', textColour: null, background: null, music: true, sound: 'holi' } } });
  const { token } = await made.json();
  const copy = await request.post(`/api/v1/greetings/${token}/forward`, { data: { senderName: 'Kabir' } });
  expect(copy.status(), await copy.text()).toBe(201);
  const second = (await copy.json()).token;
  expect((await (await request.get(`/api/v1/greetings/${second}`)).json()).design).toMatchObject({ music: true, sound: 'holi' });
  await page.goto(`/g/${second}`);
  // Nothing plays by itself; one tap starts it and the next one stops it.
  await page.getByRole('button', { name: 'Play the sound' }).click();
  const button = page.getByRole('button', { name: 'Music' });
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  expect(errors).toEqual([]);
});

test('a meme can be changed, sent and passed on', async ({ page, request }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/memes');
  await expect(page.getByRole('heading', { name: 'Memes', level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Sarcastic wishes' })).toBeVisible();
  await page.screenshot({ path: test.info().outputPath('memes.png'), fullPage: true });
  await page.goto('/create?festival=birthday&template=birthday-meme-cake');
  await page.getByRole('button', { name: 'Message', exact: true }).click();
  await expect(page.getByLabel('Message', { exact: true })).toHaveValue('That is a lie. I came for the cake.');
  await page.screenshot({ path: test.info().outputPath('words.png') });
  await page.getByLabel('Your name').fill('Meera');
  await page.getByRole('button', { name: 'Colours, sound and photo' }).click();
  await page.locator('label', { has: page.getByLabel('Guilty dog') }).click();
  await page.screenshot({ path: test.info().outputPath('style.png'), fullPage: true });
  expect(errors).toEqual([]);

  const design = { scene: 'meme-cat', palette: 'rani', layout: 'meme', tone: 'light', font: 'rozha', animation: 'rise', effect: 'none', opening: 'none', textColour: null, background: null, music: false };
  const made = await request.post('/api/v1/greetings', { data: { festival: 'birthday', template: 'birthday-meme-cake', title: 'I came to celebrate you', message: 'That is a lie. I came for the cake.', senderName: 'Meera', lang: 'en', design } });
  const copy = await request.post(`/api/v1/greetings/${(await made.json()).token}/forward`, { data: { senderName: 'Kabir' } });
  expect(copy.status(), await copy.text()).toBe(201);
  await page.goto(`/g/${(await copy.json()).token}`);
  await expect(card(page)).toContainText('I came for the cake');
  await expect(card(page)).toContainText('Kabir');
  await page.waitForTimeout(2500);
  await page.screenshot({ path: test.info().outputPath('greeting.png') });
  expect(errors).toEqual([]);
});

test('a card takes one tap, a name and one button', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/create');
  await page.getByRole('link', { name: /^Birthday/ }).click();
  const preview = page.getByRole('region', { name: 'Preview' });
  await expect(preview).toContainText('Happy Birthday');
  await expect(preview).not.toContainText('Your message goes here');
  // Without a name the page says what is missing, and the cursor is already there.
  await page.getByRole('button', { name: 'Create my link' }).click();
  const name = page.getByLabel('Your name');
  await expect(name).toBeFocused();
  await expect(page.getByRole('alert').filter({ hasText: 'Add your name' })).toBeVisible();
  const before = await preview.innerText();
  await page.getByRole('button', { name: 'Another message' }).click();
  await expect.poll(() => preview.innerText()).not.toBe(before);
  await name.fill('Meera');
  await page.getByRole('button', { name: 'Create my link' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /ready/i })).toBeVisible();
  // The next card starts with the name filled in and with its own words.
  await page.getByRole('link', { name: 'Create your own' }).or(page.locator('main a[href="/create"]')).first().click();
  await page.getByRole('link', { name: /^Thank/ }).first().click();
  await expect(page.getByLabel('Your name')).toHaveValue('Meera');
  expect(errors).toEqual([]);
});

test('own words stay when the card, its language or the page changes', async ({ page }) => {
  await page.goto('/create?festival=diwali');
  const words = page.getByRole('button', { name: 'Message', exact: true });
  await words.click();
  const message = page.getByLabel('Message', { exact: true });
  const first = await message.inputValue();
  // Words from us follow the language of the card.
  await page.getByLabel('Language of the card').selectOption('hi');
  await expect(message).toHaveValue(/[\u0900-\u097f]/);
  expect(await message.inputValue()).not.toBe(first);
  // Words from the visitor do not.
  await message.fill('See you at eight, bring the sweets.');
  await page.getByLabel('Language of the card').selectOption('en');
  await page.getByRole('button', { name: 'Choose a card' }).click();
  await page.getByText('Floral', { exact: true }).click();
  const preview = page.getByRole('region', { name: 'Preview' });
  await expect(preview).toContainText('See you at eight');
  await page.reload();
  await expect(preview).toContainText('See you at eight');
});

test('a name typed while the page is still loading is kept', async ({ page }) => {
  let release = () => {};
  const wait = new Promise<void>((r) => (release = r));
  await page.route(/\/assets\/.*\.js/, async (route) => {
    await wait;
    await route.continue();
  });
  await page.goto('/create?festival=holi', { waitUntil: 'commit' });
  const name = page.getByLabel('Your name');
  await name.fill('Meera');
  release();
  await page.getByRole('button', { name: 'Colours, sound and photo' }).click();
  await expect(name).toHaveValue('Meera');
  await expect(page.getByRole('region', { name: 'Preview' })).toContainText('Meera');
});

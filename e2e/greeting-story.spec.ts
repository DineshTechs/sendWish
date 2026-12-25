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
  await expect(a.page.getByRole('heading', { name: 'Choose a card' })).toBeVisible();
  await a.page.getByText('Traditional', { exact: true }).click();
  await a.page.getByRole('button', { name: 'Next' }).click();
  await a.page.getByRole('button', { name: 'Surprise me' }).click();
  const message = await a.page.getByLabel('Message', { exact: true }).inputValue();
  expect(message.length).toBeGreaterThan(10);
  await a.page.getByRole('button', { name: 'Next' }).click();
  await a.page.getByLabel('Your name').fill('Asha Verma');
  await a.page.getByLabel(/Your phone number/).fill('+91 98765 43210');
  await a.page.getByRole('switch', { name: /Show/ }).click();
  await a.page.getByRole('button', { name: 'Next' }).click();
  await a.page.getByRole('button', { name: 'Next' }).click();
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

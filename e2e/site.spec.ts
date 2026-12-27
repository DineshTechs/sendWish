import { expect, test, type Page } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const make = async (page: Page) => {
  const r = await page.request.post('/api/v1/greetings', { data: { festival: 'holi', title: 'Happy Holi', message: 'Colours for your whole year.', senderName: 'Meera', lang: 'en', design: { scene: 'colours', palette: 'gulal', layout: 'spread', tone: 'dark', font: 'rozha', animation: 'rise', effect: 'none', opening: 'none', textColour: null, background: null, music: false } } });
  expect(r.status(), await r.text()).toBe(201);
  return (await r.json()) as { token: string; manageToken: string };
};

test('a greeting can be read before any script has run', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: test.info().project.use.baseURL });
  const page = await context.newPage();
  const { token } = await make(page);
  await page.goto(`/g/${token}`);
  const text = page.getByText('Colours for your whole year.');
  await expect(text).toBeVisible();
  await expect.poll(() => text.evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
  await context.close();
});

test('pages opened before still work without a connection, private ones are not kept', async ({ page, context }) => {
  await page.goto('/');
  test.skip(!(await page.locator('script[src^="/assets/"]').count()), 'Offline support is part of the production build');
  await page.evaluate(() => navigator.serviceWorker.ready);
  const { token } = await make(page);
  await page.goto('/festivals/diwali');
  await page.goto(`/g/${token}`);
  await page.waitForLoadState('networkidle');
  await context.setOffline(true);
  await page.goto('/festivals/diwali');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Diwali');
  await page.goto('/festivals/onam');
  await expect(page.getByRole('heading', { name: 'You are offline' })).toBeVisible();
  const kept = await page.evaluate(async () => (await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).map((r) => new URL(r.url).pathname)))).flat());
  expect(kept.filter((p) => /^\/(g|manage|admin|account)\/|\/greetings|\/me|\/auth/.test(p))).toEqual([]);
});

test('the admin area needs a staff account', async ({ page }) => {
  test.skip(!process.env.ADMIN_EMAIL || test.info().project.name !== 'desktop', 'Uses the seeded administrator, on one screen size');
  expect((await page.request.get('/api/v1/admin/dashboard')).status()).toBe(401);
  await page.goto('/admin/messages');
  await page.getByLabel('Email address').fill(process.env.ADMIN_EMAIL!);
  await page.getByLabel('Password').fill('not the password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByLabel('Password').fill(process.env.ADMIN_PASSWORD!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Messages' })).toBeVisible();

  // Add, find, change and delete a message.
  const text = `A test message ${Date.now()}`;
  await page.getByRole('button', { name: 'Add message' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Occasion').selectOption('holi');
  await dialog.getByRole('textbox', { name: 'Message' }).fill(text);
  await dialog.getByRole('checkbox', { name: 'Funny' }).check();
  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(dialog).toBeHidden();
  await page.getByLabel('Search messages').fill(text);
  const row = page.getByRole('row').filter({ hasText: text });
  await expect(row).toBeVisible();
  await row.getByRole('button', { name: 'Edit' }).click();
  await dialog.getByRole('textbox', { name: 'Message' }).fill(`${text} changed`);
  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('row').filter({ hasText: `${text} changed` })).toBeVisible();
  await page.getByRole('row').filter({ hasText: text }).getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Delete it' }).click();
  await expect(page.getByText('No messages match.')).toBeVisible();

  // Search engine settings reach the public pages.
  await page.goto('/admin/search-engines');
  await page.getByLabel('Bing Webmaster Tools code').fill('<meta name="msvalidate.01" content="TEST123" />');
  await page.getByLabel('Language').selectOption('hi');
  await page.getByText('Home page', { exact: true }).click();
  await page.getByLabel('Title', { exact: true }).first().fill('जाँच का शीर्षक');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByLabel('Bing Webmaster Tools code')).toHaveValue('TEST123');
  const hindi = await (await page.request.get('/hi')).text();
  expect(hindi).toContain('content="TEST123"');
  expect(hindi).toMatch(/<title[^>]*>जाँच का शीर्षक \| /);
  await page.getByLabel('Bing Webmaster Tools code').fill('');
  await page.getByLabel('Title', { exact: true }).first().fill('');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect.poll(async () => (await page.request.get('/hi')).text()).not.toContain('TEST123');

  // A reported greeting can be blocked.
  const { token } = await make(page);
  await page.request.post(`/api/v1/greetings/${token}/report`, { data: { reason: 'spam', details: `Report for ${token}` } });
  await page.goto('/admin/reports');
  const report = page.getByRole('listitem').filter({ hasText: `Report for ${token}` });
  await report.getByRole('button', { name: 'Block this greeting' }).click();
  await page.getByRole('button', { name: 'Block it', exact: true }).click();
  // The open dialog hides the list from this check, so wait for it to close, which happens after the answer.
  await expect(page.getByRole('alertdialog').or(page.getByRole('dialog'))).toHaveCount(0);
  await expect(report).toBeHidden();
  expect((await page.goto(`/g/${token}`))!.status()).toBe(410);
});

test('scheduling asks for an account, sending does not, and nothing is lost on the way', async ({ page }) => {
  const { token } = await make(page);
  await page.goto(`/g/${token}#share`);
  await expect(page.getByRole('link', { name: 'WhatsApp' }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Schedule for later' }).click();
  await expect(page.getByRole('button', { name: 'Schedule it' })).toHaveCount(0);
  await page.getByLabel('Name', { exact: true }).fill('Meera');
  await page.getByLabel('Email address').fill(`e2e-${test.info().project.name}-${Date.now()}@sendwish.test`);
  await page.getByLabel('Password').fill('a long test password');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(new RegExp(`/g/${token}`));
  await page.getByLabel('Date').fill(new Date(Date.now() + 5 * 86_400_000).toISOString().slice(0, 10));
  await page.getByLabel('Time').fill('18:30');
  await page.getByRole('button', { name: 'Schedule it' }).click();
  await expect(page.getByText(/6:30\s?pm/i)).toBeVisible({ timeout: 20_000 });
  await page.goto('/account');
  await expect(page.getByText('Waiting', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Change time' }).click();
  await page.getByRole('dialog').getByLabel('Time').fill('07:15');
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText(/7:15\s?am/i)).toBeVisible();
  await page.getByRole('button', { name: 'Cancel it' }).click();
  await expect(page.getByText('Nothing is planned.')).toBeVisible();
  expect(await page.evaluate(async () => (await fetch('/api/v1/me', { method: 'DELETE' })).status)).toBe(204);
});

test('a tab that was open while the site was updated moves to the new version by itself', async ({ browser }) => {
  // The service worker would fetch the file itself, out of reach of the route below.
  const context = await browser.newContext({ serviceWorkers: 'block', locale: 'en-IN' });
  const page = await context.newPage();
  let updated = false;
  await page.route(/\/assets\/festivals-.*\.js/, (route) => (updated ? route.continue() : route.fulfill({ status: 404, body: '' })));
  await page.goto('/about-festivals');
  await page.waitForLoadState('networkidle');
  page.once('load', () => { updated = true; });
  await page.evaluate(() => { sessionStorage.removeItem('sw_retry'); });
  await page.locator('footer a[href="/festivals"]').first().click();
  await page.waitForFunction(() => (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming).type === 'reload');
  await expect(page).toHaveURL(/\/festivals$/);
  await expect(page.locator('main a[href^="/festivals/"]').first()).toBeVisible();
  await context.close();
});

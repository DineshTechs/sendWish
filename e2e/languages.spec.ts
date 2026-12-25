import { expect, test } from '@playwright/test';

const LANGS = ['en', 'hi', 'bn', 'pa', 'gu', 'mr', 'ta', 'te', 'kn', 'ml', 'or', 'ur'];
const PAGES = ['/', '/wishes', '/wishes/diwali-wishes', '/festivals/diwali', '/festival-calendar', '/festival-calendar/2027/february', '/greeting-templates', '/create?festival=diwali'];

for (const lang of LANGS) {
  test(`pages fit the screen and name their languages: ${lang}`, async ({ page }) => {
    test.setTimeout(180_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    await page.context().addCookies([{ name: 'sw_lang', value: lang, url: test.info().project.use.baseURL! }]);
    for (const path of PAGES) {
      const address = lang === 'en' ? path : `/${lang}${path === '/' ? '' : path}`;
      await page.goto(address, { waitUntil: 'load' });
      expect(new URL(page.url()).pathname, address).toBe(address.split('?')[0]);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('html')).toHaveAttribute('dir', lang === 'ur' ? 'rtl' : 'ltr');
      // Browsers may offer to translate English, but leave a chosen language alone.
      await expect(page.locator('meta[name=google][content=notranslate]')).toHaveCount(lang === 'en' ? 0 : 1);
      expect(await page.evaluate(() => document.documentElement.translate)).toBe(lang === 'en');
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(wide, `${address} is wider than the screen`).toBeLessThanOrEqual(1);
      if (!path.startsWith('/create')) {
        await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', new RegExp(`${address === '/' ? '/?' : address}$`));
        expect(await page.locator('link[rel=alternate][hreflang]').count(), address).toBe(13);
      }
    }
    expect(errors).toEqual([]);
  });
}

test('the site opens in the language of the phone and remembers a change', async ({ browser }, info) => {
  const context = await browser.newContext({ ...info.project.use, locale: 'ta-IN' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page).toHaveURL(/\/ta$/);
  await context.addCookies([{ name: 'sw_lang', value: 'en', url: info.project.use.baseURL! }]);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await context.close();
});

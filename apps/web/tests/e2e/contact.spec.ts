import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const contact = JSON.parse(readFileSync(new URL('../fixtures/CONTACT_PAGE_QUERY.json', import.meta.url), 'utf8'));

test.describe('contact page', () => {
  test('has the quote slot and the 3 "how it works" steps; no sticky CTA', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/contact-us/');
    await expect(page.locator('h1')).toHaveText(contact.heroHeading);
    await expect(page.locator('#quote')).toHaveCount(1);
    await expect(page.locator('#process h2')).toHaveText(contact.stepsHeading);
    await expect(page.locator('#process ol > li')).toHaveCount(3);
    await expect(page.locator('.sticky-cta')).toHaveCount(0);
  });
});

test.describe('legal pages', () => {
  for (const slug of ['privacy', 'terms']) {
    test(`/${slug}/ returns 200 with an h1`, async ({ page }) => {
      const res = await page.goto(`/${slug}/`);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
    });
  }
});

test.describe('404', () => {
  test('serves a 404 page linking home, services and contact', async ({ page }) => {
    await page.goto('/404/');
    await expect(page.locator('h1')).toHaveCount(1);
    const main = page.locator('main');
    await expect(main.locator('a[href="/"]')).not.toHaveCount(0);
    await expect(main.locator('a[href="/#services"]')).not.toHaveCount(0);
    await expect(main.locator('a[href="/contact-us/"]')).not.toHaveCount(0);
  });
});

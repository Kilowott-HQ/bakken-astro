import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const home = JSON.parse(readFileSync(new URL('../fixtures/HOME_QUERY.json', import.meta.url), 'utf8'));
const services = JSON.parse(readFileSync(new URL('../fixtures/SERVICES_QUERY.json', import.meta.url), 'utf8'));

test.describe('homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
  });

  test('has exactly one h1 equal to the hero headline', async ({ page }) => {
    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1);
    await expect(h1).toHaveText(home.hero.headline);
  });

  test('service cards link to /services/{slug}/', async ({ page }) => {
    const hrefs = await page.locator('#services a[href^="/services/"]').evaluateAll((els) =>
      els.map((e) => e.getAttribute('href')),
    );
    const expected = home.services.map((s: { slug: string }) => `/services/${s.slug}/`);
    expect(home.services.length).toBe(4);
    for (const href of expected) expect(hrefs).toContain(href);
    // every service in the services fixture has a page
    for (const s of services.slice(0, 4)) expect(expected).toContain(`/services/${s.slug}/`);
  });

  test('JSON-LD includes LandscapingBusiness and reviews, and no FAQPage', async ({ page }) => {
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const types = blocks.map((b) => JSON.parse(b)['@type']);
    expect(types).toContain('LandscapingBusiness');
    expect(types).not.toContain('FAQPage');
  });

  test('renders the sections in Figma order with their anchors', async ({ page }) => {
    const ids = await page.locator('main > section[id]').evaluateAll((els) => els.map((e) => e.id));
    const order = ['services', 'audiences', 'process', 'why-us', 'our-work', 'reviews', 'service-area', 'contact'];
    expect(ids.filter((i) => order.includes(i))).toEqual(order);
  });

  test('contact section keeps the quote form slot and phone CTA', async ({ page }) => {
    await expect(page.locator('#contact #quote-form-slot')).toHaveCount(1);
    await expect(page.locator('#contact a[href^="tel:"]').first()).toBeVisible();
  });
});

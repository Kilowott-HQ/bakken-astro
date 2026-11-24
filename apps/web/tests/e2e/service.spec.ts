import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const fx = (name: string) => JSON.parse(readFileSync(new URL(`../fixtures/${name}.json`, import.meta.url), 'utf8'));
const bySlug = fx('SERVICE_BY_SLUG_QUERY');
const services = fx('SERVICES_QUERY') as Array<{ slug: string; title: string }>;
const SLUGS = ['weekly-maintenance', 'seasonal-cleanups', 'snow-ice-control', 'service-work'];

test.describe('service template', () => {
  for (const slug of SLUGS) {
    test(`/services/${slug}/ renders its content`, async ({ page }) => {
      const svc = bySlug[slug];
      await page.setViewportSize({ width: 1440, height: 900 });
      const res = await page.goto(`/services/${slug}/`);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveText(svc.title);

      const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((b) => JSON.parse(b));
      const crumbs = ld.find((d) => d['@type'] === 'BreadcrumbList');
      expect(crumbs.itemListElement).toHaveLength(3);
      expect(crumbs.itemListElement.map((i: { name: string }) => i.name)).toEqual(['Home', 'Services', svc.title]);
      expect(ld.some((d) => d['@type'] === 'Service')).toBe(true);

      await expect(page.locator('#get-started h2')).toHaveText(svc.ctaHeading);
    });
  }

  test('"Explore our services" lists the other 3 services, not the current one', async ({ page }) => {
    await page.goto('/services/weekly-maintenance/');
    const section = page.locator('#services');
    await expect(section.locator('h2')).toHaveText(bySlug['weekly-maintenance'].exploreHeading);
    const hrefs = await section.locator('a[href^="/services/"]').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
    const expected = services.filter((s) => s.slug !== 'weekly-maintenance').map((s) => `/services/${s.slug}/`);
    expect([...hrefs].sort()).toEqual([...expected].sort());
  });

  test('sections follow the Figma order', async ({ page }) => {
    await page.goto('/services/weekly-maintenance/');
    const ids = await page.locator('main > section[id]').evaluateAll((els) => els.map((e) => e.id));
    expect(ids).toEqual(['hero', 'included', 'process', 'reviews', 'faq', 'services', 'service-area', 'projects', 'get-started']);
  });

  test('no empty headings render', async ({ page }) => {
    await page.goto('/services/service-work/');
    const empty = await page.locator('h1,h2,h3').evaluateAll((els) => els.filter((e) => !e.textContent?.trim()).length);
    expect(empty).toBe(0);
  });
});

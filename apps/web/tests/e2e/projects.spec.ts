import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const fx = (name: string) => JSON.parse(readFileSync(new URL(`../fixtures/${name}.json`, import.meta.url), 'utf8'));
const projects = fx('PROJECTS_QUERY') as Array<{ slug: string; title: string; category: { title: string } }>;
const bySlug = fx('PROJECT_BY_SLUG_QUERY');

test.describe('projects collection', () => {
  test('lists every project with exactly one pressed tab', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/projects/');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('[data-project-card]')).toHaveCount(projects.length);
    await expect(page.locator('project-filter button[aria-pressed="true"]')).toHaveCount(1);
  });

  test('?category=hardscapes shows only Hardscapes cards and presses that tab', async ({ page }) => {
    await page.goto('/projects/?category=hardscapes');
    const tab = page.getByRole('button', { name: 'Hardscapes', exact: true });
    await expect(tab).toHaveAttribute('aria-pressed', 'true');
    const want = projects.filter((p) => p.category.title === 'Hardscapes');
    expect(want.length).toBeGreaterThan(0);
    await expect(page.locator('[data-project-card]:visible')).toHaveCount(want.length);
    await expect(page.locator('[data-project-card]:visible .project-card__tag--dark')).toHaveText(want.map(() => 'Hardscapes'));
  });

  test('clicking a tab filters and the "all" tab restores everything', async ({ page }) => {
    await page.goto('/projects/');
    await page.getByRole('button', { name: 'Fencing', exact: true }).click();
    await expect(page.locator('[data-project-card]:visible')).toHaveCount(1);
    await page.getByRole('button', { name: fx('PROJECTS_PAGE_QUERY').filterAllLabel, exact: true }).click();
    await expect(page.locator('[data-project-card]:visible')).toHaveCount(projects.length);
  });

  test('canonical of /projects/?category=x is /projects/', async ({ page }) => {
    await page.goto('/projects/?category=x');
    const href = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(href).toMatch(/\/projects\/$/);
  });
});

test.describe('case studies', () => {
  test('cultus lake has h1, before/after slider, gallery and CreativeWork JSON-LD', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/cultus-lake-patio-fire-pit/');
    await expect(page.locator('h1')).toHaveText(bySlug['cultus-lake-patio-fire-pit'].title);
    await expect(page.getByRole('slider', { name: 'Compare before and after' })).toHaveCount(1);
    await expect(page.getByRole('heading', { name: bySlug['cultus-lake-patio-fire-pit'].galleryHeading })).toBeVisible();
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((b) => JSON.parse(b));
    expect(ld.some((d) => d['@type'] === 'CreativeWork')).toBe(true);
  });

  test('a project without a gallery omits "Explore the space"', async ({ page }) => {
    await page.goto('/willow-creek-retreat/');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'Explore the space' })).toHaveCount(0);
  });

  test('sections follow the Figma order and "more projects" shows 3 others', async ({ page }) => {
    await page.goto('/willow-creek-retreat/');
    const ids = await page.locator('main > section[id]').evaluateAll((els) => els.map((e) => e.id));
    expect(ids).toEqual(['hero', 'brief', 'our-work', 'scope', 'phases', 'by-the-numbers', 'client-story', 'more-projects', 'get-started']);
    const links = await page.locator('#more-projects [data-project-card] h3 a').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
    expect(links).toHaveLength(3);
    expect(links).not.toContain('/willow-creek-retreat/');
  });
});

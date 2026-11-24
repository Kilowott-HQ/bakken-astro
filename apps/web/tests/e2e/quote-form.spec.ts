import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const settings = JSON.parse(readFileSync(new URL('../fixtures/SETTINGS_QUERY.json', import.meta.url), 'utf8'));

async function fill(page: Page) {
  const f = page.locator('quote-form').first();
  await f.getByLabel('Full name').fill('Sam Lee');
  await f.getByLabel('Phone').fill('(555) 010-0199');
  await f.getByLabel('Email').fill('sam@example.com');
  return f;
}

test.describe('quote form', () => {
  test('submit is disabled while pending and a double click sends one request', async ({ page }) => {
    let calls = 0;
    await page.route('**/api/quote/', async (route) => {
      calls++;
      await new Promise((r) => setTimeout(r, 500));
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    });
    await page.goto('/contact-us/');
    const f = await fill(page);
    const btn = f.locator('button[type="submit"]');
    await btn.dblclick();
    await expect(btn).toBeDisabled();
    await expect(f.getByRole('status')).toContainText(settings.formMessages.success);
    expect(calls).toBe(1);
  });

  test('502 shows the error message with the phone number from settings', async ({ page }) => {
    await page.route('**/api/quote/', (route) =>
      route.fulfill({ status: 502, contentType: 'application/json', body: '{"ok":false,"error":"upstream"}' }),
    );
    await page.goto('/contact-us/');
    const f = await fill(page);
    await f.locator('button[type="submit"]').click();
    await expect(f.getByRole('status')).toHaveText(
      `Something went wrong sending your request. Please call us at ${settings.phone} or try again.`,
    );
    await expect(f.locator('button[type="submit"]')).toBeEnabled();
  });

  test('200 replaces the form with the success message', async ({ page }) => {
    await page.route('**/api/quote/', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }),
    );
    await page.goto('/');
    const f = await fill(page);
    await f.locator('button[type="submit"]').click();
    await expect(f.getByRole('status')).toHaveText(settings.formMessages.success);
    await expect(f.locator('form')).toBeHidden();
  });

  test('invalid fields show linked errors and send nothing', async ({ page }) => {
    let calls = 0;
    await page.route('**/api/quote/', (route) => {
      calls++;
      return route.abort();
    });
    await page.goto('/contact-us/');
    const f = page.locator('quote-form').first();
    await f.locator('button[type="submit"]').click();
    const email = f.getByLabel('Email');
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    const err = await email.getAttribute('aria-describedby');
    await expect(page.locator(`#${err}`)).toBeVisible();
    expect(calls).toBe(0);
  });
  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('shows a call/email notice with a tel: link', async ({ page }) => {
      await page.goto('/contact-us/');
      const link = page.locator('quote-form .qf__noscript a[href^="tel:"]');
      await expect(link).toBeVisible();
      await expect(link).toHaveText(settings.phone);
    });
  });
});

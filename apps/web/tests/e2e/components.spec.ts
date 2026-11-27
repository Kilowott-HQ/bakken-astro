import { expect, test } from '@playwright/test';

const SINK = '/_dev/kitchen-sink/';

test.describe('before/after slider', () => {
  test('range starts at 50 and ArrowRight x6 moves it to 80', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(SINK);
    const range = page.getByRole('slider', { name: 'Compare before and after' }).first();
    await expect(range).toHaveValue('50');
    await range.focus();
    for (let i = 0; i < 6; i++) await range.press('ArrowRight');
    await expect(range).toHaveValue('80');
    const pos = await page
      .locator('before-after')
      .first()
      .evaluate((el) => (el as HTMLElement).style.getPropertyValue('--pos').trim());
    expect(pos).toBe('80%');
  });
});

test.describe('mobile nav', () => {
  test('hidden by default, toggled by the button, closed by Esc with focus returned', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(SINK);
    const button = page.locator('mobile-nav button[aria-controls]');
    const menu = page.locator('#mobile-menu');
    await expect(menu).toBeHidden();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await button.click();
    await expect(menu).toBeVisible();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
  });

  test('desktop shows the inline nav and no menu button', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(SINK);
    await expect(page.locator('mobile-nav button[aria-controls]')).toBeHidden();
    const nav = page.getByRole('navigation', { name: 'Primary' });
    // "Services" is a dropdown toggle (button) listing the service pages.
    await expect(nav.getByRole('button', { name: 'Services' })).toHaveAttribute('aria-expanded', 'false');
    await expect(nav.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/projects/');
    await expect(nav.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact-us/');
    await expect(page.locator('header').getByRole('link', { name: /Get a Quote/ })).toHaveAttribute(
      'href',
      '/contact-us/#quote',
    );
  });
});

test('no horizontal scroll at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(SINK);
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(360);
});

test('Section with when=[] renders no <section>', async ({ page }) => {
  await page.goto(SINK);
  const empty = page.getByTestId('empty-section');
  await expect(empty).toHaveCount(1);
  await expect(empty.locator('section')).toHaveCount(0);
  // Every optional component given empty data renders nothing.
  await expect(page.getByTestId('empty-states').locator('section')).toHaveCount(0);
});

test.describe('marquees (trust bar, badge strip)', () => {
  test('animates on mobile by default', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(SINK);
    const name = await page.locator('.trust-bar .marquee__track').evaluate((el) => getComputedStyle(el).animationName);
    expect(name).not.toBe('none');
  });

  for (const bar of [
    { root: '.trust-bar', subject: 'announcements' },
    { root: '.badge-strip', subject: 'credentials' },
  ]) {
    test(`${bar.root}: static row (no animation, no toggle) at 768px and up`, async ({ page }) => {
      test.skip(bar.root === '.trust-bar', 'trust bar animates at every width (see below)');
      for (const width of [768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(SINK);
        const track = page.locator(`${bar.root} .marquee__track`);
        expect(await track.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
        await expect(page.locator(`${bar.root} .marquee-toggle`)).toBeHidden();
      }
    });

    test(`${bar.root}: pause/play toggle stops and resumes the marquee (mouse)`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto(SINK);
      const root = page.locator(bar.root);
      const track = root.locator('.marquee__track');
      const playState = () => track.evaluate((el) => getComputedStyle(el).animationPlayState);
      const toggle = root.getByRole('button', { name: `Pause ${bar.subject}` });
      await toggle.scrollIntoViewIfNeeded();
      await expect(toggle).toBeVisible();
      await expect(toggle).toHaveAttribute('aria-pressed', 'false');
      const box = await toggle.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(await playState()).toBe('running');

      await toggle.click();
      const play = root.getByRole('button', { name: `Play ${bar.subject}` });
      await expect(play).toHaveAttribute('aria-pressed', 'true');
      expect(await playState()).toBe('paused');

      // A plain click on Play resumes immediately, even though the toggle keeps focus.
      await play.click();
      await expect(root.getByRole('button', { name: `Pause ${bar.subject}` })).toHaveAttribute('aria-pressed', 'false');
      expect(await playState()).toBe('running');
    });

    test(`${bar.root}: toggle works from the keyboard and its own focus does not pause`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto(SINK);
      const root = page.locator(bar.root);
      const track = root.locator('.marquee__track');
      const playState = () => track.evaluate((el) => getComputedStyle(el).animationPlayState);
      const toggle = root.locator('.marquee-toggle');
      await toggle.focus();
      expect(await playState()).toBe('running');
      await page.keyboard.press('Enter');
      expect(await playState()).toBe('paused');
      await page.keyboard.press('Enter');
      expect(await playState()).toBe('running');
    });
  }

  test('trust bar animates at 768 and 1440 with a visible 44px toggle that pauses it', async ({ page }) => {
    for (const width of [768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(SINK);
      const root = page.locator('.trust-bar');
      const track = root.locator('.marquee__track');
      expect(await track.evaluate((el) => getComputedStyle(el).animationName)).not.toBe('none');
      const toggle = root.getByRole('button', { name: 'Pause announcements' });
      await expect(toggle).toBeVisible();
      const box = await toggle.boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
      await toggle.click();
      expect(await track.evaluate((el) => getComputedStyle(el).animationPlayState)).toBe('paused');
      // items never wrap
      const ws = await root.locator('.trust-bar__item').first().evaluate((el) => getComputedStyle(el).whiteSpace);
      expect(ws).toBe('nowrap');
    }
  });

  test('trust bar is static and wrapped at 1440 under prefers-reduced-motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(SINK);
    expect(await page.locator('.trust-bar .marquee__track').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    await expect(page.locator('.trust-bar .marquee-toggle')).toBeHidden();
  });

  test('stops under prefers-reduced-motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(SINK);
    const name = await page.locator('.trust-bar .marquee__track').evaluate((el) => getComputedStyle(el).animationName);
    expect(name).toBe('none');
  });
});

test.describe('sticky quote CTA', () => {
  test('visible under 768px, links to the quote form, and never covers the footer', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(SINK);
    const bar = page.locator('.sticky-cta');
    await expect(bar).toBeVisible();
    await expect(bar.getByRole('link', { name: /Get a Quote/ })).toHaveAttribute('href', '/contact-us/#quote');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const barTop = await bar.evaluate((el) => el.getBoundingClientRect().top);
    const footerBottom = await page
      .locator('footer .footer__legal')
      .evaluate((el) => el.getBoundingClientRect().bottom);
    expect(footerBottom).toBeLessThanOrEqual(barTop + 0.5);
  });

  test('hidden at 768px and up', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto(SINK);
    await expect(page.locator('.sticky-cta')).toBeHidden();
  });
});

test('footer: service links, legal links, copyright, no agency credit unless in settings', async ({ page }) => {
  await page.goto(SINK);
  const footer = page.locator('footer');
  for (const slug of ['weekly-maintenance', 'seasonal-cleanups', 'snow-ice-control', 'service-work']) {
    await expect(footer.locator(`a[href="/services/${slug}/"]`)).toHaveCount(1);
  }
  await expect(footer.locator('a[href="/privacy/"]')).toHaveCount(1);
  await expect(footer.locator('a[href="/terms/"]')).toHaveCount(1);
  await expect(footer.locator('a[href^="tel:"]')).toHaveCount(1);
  await expect(footer.locator('a[href^="mailto:"]')).toHaveCount(1);
  await expect(footer).toContainText(`© ${new Date().getFullYear()} Bakken Landscape. All rights reserved.`);
  await expect(footer).not.toContainText('Built by iGrow');
});

test('testimonial stars render from rating alone (verified gates JSON-LD only)', async ({ page }) => {
  await page.goto(SINK);
  const unverified = page.locator('.review').filter({ hasText: 'several properties' });
  await expect(unverified).toHaveCount(1);
  await expect(unverified.locator('.stars')).toHaveCount(1);
  await expect(unverified.locator('.stars .visually-hidden')).toHaveText('Rated 5.0 out of 5');
  await expect(unverified).not.toContainText('Verified customer');
});

test('FAQ is a native disclosure that expands on click', async ({ page }) => {
  await page.goto(SINK);
  const second = page.locator('.faq details').nth(1);
  await expect(second).not.toHaveAttribute('open', '');
  await second.locator('summary').click();
  await expect(second).toHaveAttribute('open', '');
});

test('images: priority image is eager, others lazy, all reserve space', async ({ page }) => {
  await page.goto(SINK);
  const imgs = await page.locator('main img').evaluateAll((els) =>
    els.map((e) => ({
      loading: e.getAttribute('loading'),
      w: e.getAttribute('width'),
      h: e.getAttribute('height'),
      priority: e.hasAttribute('fetchpriority'),
    })),
  );
  expect(imgs.length).toBeGreaterThan(0);
  for (const i of imgs) {
    expect(i.w).toBeTruthy();
    expect(i.h).toBeTruthy();
    expect(i.loading).toBe(i.priority ? 'eager' : 'lazy');
  }
});

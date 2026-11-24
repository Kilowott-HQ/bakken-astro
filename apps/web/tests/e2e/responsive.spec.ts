import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { ROUTES, SNAPSHOT_WIDTHS, VIEWPORTS } from './routes';

/**
 * Tap-target exclusions (documented):
 * - Links inside `.prose` (Portable Text inline links): inline text links inside running copy are
 *   exempt from the 44px minimum (WCAG 2.5.8 inline exception).
 * - The skip link while it is not focused: it sits off-screen until focused.
 * - Elements that are not rendered (display:none / visibility:hidden / zero-size), e.g. the closed
 *   mobile-nav drawer and desktop-only nav.
 */
async function smallTapTargets(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const out: string[] = [];
    for (const el of Array.from(document.querySelectorAll<HTMLElement>('a, button, input, select, textarea'))) {
      if (el.closest('.prose')) continue;
      if (el.classList.contains('skip-link') && document.activeElement !== el) continue;
      if (!el.checkVisibility({ visibilityProperty: true })) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.height < 44) {
        out.push(`${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).split(' ').join('.') : ''} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 40)}" h=${r.height.toFixed(1)}`);
      }
    }
    return out;
  });
}

const slug = (route: string) => route.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '') || 'home';

for (const route of ROUTES) {
  for (const vp of VIEWPORTS) {
    test(`${route} @ ${vp.width}x${vp.height}`, async ({ page }) => {
      await page.setViewportSize(vp);
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);

      // 1. No horizontal scroll.
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, 'horizontal overflow (px)').toBeLessThanOrEqual(0);

      // 2. Tap targets >= 44px tall under 768px.
      if (vp.width < 768) {
        expect(await smallTapTargets(page), 'tap targets under 44px tall').toEqual([]);
      }

      // 3. axe: 0 serious / critical violations.
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      const blocking = results.violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).slice(0, 5).join(' | ')}`);
      expect(blocking, 'serious/critical axe violations').toEqual([]);

      // 4. Full-page visual snapshot at 360 / 768 / 1440.
      if (SNAPSHOT_WIDTHS.includes(vp.width)) {
        await expect(page).toHaveScreenshot(`${slug(route)}-${vp.width}.png`, { fullPage: true });
      }
    });
  }
}

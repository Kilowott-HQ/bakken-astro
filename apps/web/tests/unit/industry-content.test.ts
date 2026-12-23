import { describe, expect, it } from 'vitest';
import { INDUSTRIES } from '../../src/lib/nav';
import { INDUSTRY_CONTENT } from '../../src/lib/industry-content';

describe('INDUSTRY_CONTENT', () => {
  it('has content for every industry page', () => {
    for (const i of INDUSTRIES) expect(INDUSTRY_CONTENT[i.slug], i.slug).toBeDefined();
  });
  for (const slug of ['residential', 'commercial', 'strata']) {
    const c = INDUSTRY_CONTENT[slug]!;
    describe(slug, () => {
      it('has 6 cards, 4 expectations and 3 fit lines', () => {
        expect(c.cards).toHaveLength(6);
        expect(c.expect).toHaveLength(4);
        expect(c.fit).toHaveLength(3);
      });
      it('links cards only to the existing service pages', () => {
        for (const card of c.cards) expect(card.href).toMatch(/^\/services\/(weekly-maintenance|seasonal-cleanups|snow-ice-control)\/$/);
      });
      it('invents no numbers, prices or guarantees', () => {
        expect(JSON.stringify(c)).not.toMatch(/\$|\d+\s*(years|%)|guarantee/i);
      });
    });
  }
});

import { describe, expect, it } from 'vitest';
import { INDUSTRY_CONTENT } from '../../src/lib/industry-content';

describe('INDUSTRY_CONTENT', () => {
  const r = INDUSTRY_CONTENT.residential!;
  it('has the Residential copy: 6 cards, 4 expectations, 3 fit lines', () => {
    expect(r.cards).toHaveLength(6);
    expect(r.expect).toHaveLength(4);
    expect(r.fit).toHaveLength(3);
  });
  it('links cards only to the existing service pages', () => {
    for (const c of r.cards) expect(c.href).toMatch(/^\/services\/(weekly-maintenance|seasonal-cleanups|snow-ice-control)\/$/);
  });
  it('only Residential has its own content for now', () => {
    expect(INDUSTRY_CONTENT.commercial).toBeUndefined();
    expect(INDUSTRY_CONTENT.strata).toBeUndefined();
  });
  it('invents no numbers, prices or guarantees', () => {
    const all = JSON.stringify(r);
    expect(all).not.toMatch(/\$|\d+\s*(years|%)|guarantee/i);
  });
});

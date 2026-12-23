import { describe, expect, it } from 'vitest';
import { INDUSTRY_CONTENT } from '../../src/lib/industry-content';
import { resolveIndustryPage } from '../../src/lib/industry-page';

const defaults = {
  eyebrow: 'Residential',
  heading: 'Residential maintenance',
  lead: 'Default lead',
  servicesHeading: 'Maintenance services',
  servicesText: 'Default services text',
  serviceCards: [{ title: 'Svc', text: 'x', href: '/services/svc/' }],
};
const content = INDUSTRY_CONTENT.residential;

describe('resolveIndustryPage', () => {
  it('falls back to the code copy when Sanity has nothing', () => {
    for (const cms of [null, undefined, {}, { heading: '  ', services: [null], expect: [''], fit: [] }]) {
      const r = resolveIndustryPage(cms, content, defaults);
      expect(r.heading).toBe('Residential maintenance');
      expect(r.lead).toBe(content!.lead);
      expect(r.cards).toHaveLength(6);
      expect(r.expect).toHaveLength(4);
      expect(r.fit).toHaveLength(3);
      expect(r.servicesHeading).toBe('What we take care of');
    }
  });
  it('Sanity values win field by field', () => {
    const r = resolveIndustryPage(
      { heading: 'Homes', lead: 'New lead', services: [{ title: 'Mowing', text: 'Weekly', href: '/services/weekly-maintenance/' }], expect: ['One'], fitHeading: 'Fits if' },
      content,
      defaults,
    );
    expect(r.heading).toBe('Homes');
    expect(r.lead).toBe('New lead');
    expect(r.cards).toEqual([{ title: 'Mowing', text: 'Weekly', href: '/services/weekly-maintenance/' }]);
    expect(r.expect).toEqual(['One']);
    expect(r.fitHeading).toBe('Fits if');
    expect(r.fit).toHaveLength(3); // empty in Sanity -> code fallback
    expect(r.eyebrow).toBe('Residential');
  });
  it('without code content it lists the services and hides the extra sections', () => {
    const r = resolveIndustryPage(null, undefined, defaults);
    expect(r.cards).toEqual(defaults.serviceCards);
    expect(r.servicesText).toBe('Default services text');
    expect(r.expect).toEqual([]);
    expect(r.fit).toEqual([]);
  });
  it('Sanity can fill an industry that has no code copy', () => {
    const r = resolveIndustryPage({ expect: ['A'], expectHeading: 'Expect' }, undefined, defaults);
    expect(r.expect).toEqual(['A']);
    expect(r.expectHeading).toBe('Expect');
  });
});

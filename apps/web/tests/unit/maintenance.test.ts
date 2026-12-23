import { describe, expect, it } from 'vitest';
import { MAINTENANCE_FALLBACK, resolveMaintenance } from '../../src/lib/maintenance';

const services = [{ slug: 'weekly-maintenance' }, { slug: 'seasonal-cleanups' }, { slug: 'snow-ice-control' }, { slug: 'service-work' }];

describe('resolveMaintenance', () => {
  it('falls back to the PDF wording when the CMS is empty', () => {
    const r = resolveMaintenance(null, services);
    expect(r.heading).toBe('Maintenance services');
    expect(r.text).toBe("Every service explains what's included, how often we visit, and what you can expect.");
    expect(r.cards.map((c) => c.title)).toEqual([
      'Lawn care',
      'Garden & bed maintenance',
      'Seasonal cleanups',
      'Pruning & hedge trimming',
      'Fertilization & weed control',
      'Snow & ice control',
    ]);
  });
  it('never includes the sample placeholder or on-hold services', () => {
    const all = JSON.stringify(MAINTENANCE_FALLBACK);
    expect(all).not.toMatch(/confirm if offered/i);
    expect(all).not.toMatch(/tree|irrigation|planting|turf|hardscape|gutter/i);
  });
  it('links fallback cards to existing service pages', () => {
    const hrefs = resolveMaintenance(undefined, services).cards.map((c) => c.href);
    expect(hrefs).toEqual([
      '/services/weekly-maintenance/',
      '/services/weekly-maintenance/',
      '/services/seasonal-cleanups/',
      '/services/weekly-maintenance/',
      '/services/weekly-maintenance/',
      '/services/snow-ice-control/',
    ]);
  });
  it('does not link to a service that does not exist', () => {
    const r = resolveMaintenance(null, [{ slug: 'service-work' }]);
    expect(r.cards.every((c) => c.href === null)).toBe(true);
  });
  it('CMS content wins over the fallback', () => {
    const r = resolveMaintenance(
      { heading: 'Our work', items: [{ title: 'Mowing', text: 'Weekly.', icon: 'lawn', href: '/services/weekly-maintenance/' }, { title: 'Bad', icon: 'nope' }] },
      services,
    );
    expect(r.heading).toBe('Our work');
    expect(r.cards).toHaveLength(2);
    expect(r.cards[0]).toMatchObject({ title: 'Mowing', icon: 'lawn', href: '/services/weekly-maintenance/' });
    expect(r.cards[1].icon).toBe('asterisk');
  });
});

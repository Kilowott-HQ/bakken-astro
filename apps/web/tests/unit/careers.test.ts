import { describe, expect, it } from 'vitest';
import { applyHref, CAREERS_DEFAULTS, resolveCareers } from '../../src/lib/careers';

describe('resolveCareers', () => {
  it('falls back to the neutral copy and shows no roles or "why" section when Sanity is empty', () => {
    for (const cms of [null, undefined, {}]) {
      const c = resolveCareers(cms);
      expect(c.heading).toBe(CAREERS_DEFAULTS.heading);
      expect(c.roles).toEqual([]);
      expect(c.why).toBeNull();
      expect(c.emptyText).toContain("we'll be in touch");
      expect(c.ctaText).toContain('within one business day');
    }
  });

  it('lets Sanity win field by field', () => {
    const c = resolveCareers({ heroHeading: ' Join the crew ', whyText: 'Because.', whyPoints: ['One', '', null] });
    expect(c.heading).toBe('Join the crew');
    expect(c.eyebrow).toBe(CAREERS_DEFAULTS.eyebrow);
    expect(c.why).toEqual({ heading: CAREERS_DEFAULTS.whyHeading, text: 'Because.', points: ['One'] });
  });

  it('drops roles without a title and builds the apply link', () => {
    const c = resolveCareers({
      roles: [
        { _key: 'a', title: 'Crew member', type: 'Seasonal', applyEmail: 'jobs@example.com' },
        { _key: 'b', title: '  ' },
        { _key: 'c', title: 'Driver', applyLink: 'https://example.com/apply' },
        { _key: 'd', title: 'Other' },
      ],
    });
    expect(c.roles.map((r) => r.title)).toEqual(['Crew member', 'Driver', 'Other']);
    expect(c.roles.map((r) => r.href)).toEqual(['mailto:jobs@example.com', 'https://example.com/apply', '/contact-us/']);
    expect(c.roles[1]?.external).toBe(true);
  });

  it('only accepts http(s) links and valid emails', () => {
    expect(applyHref({ applyLink: 'javascript:alert(1)' })).toBe('/contact-us/');
    expect(applyHref({ applyEmail: 'not an email' })).toBe('/contact-us/');
  });
});

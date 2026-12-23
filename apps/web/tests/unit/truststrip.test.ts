import { describe, expect, it } from 'vitest';
import { resolveTrustStrip, TRUST_FALLBACK } from '../../src/lib/truststrip';

describe('resolveTrustStrip', () => {
  it('uses the built-in four items when the CMS array is empty or missing', () => {
    for (const input of [null, undefined, [], [null], [{ label: '  ' }]]) {
      expect(resolveTrustStrip(input).map((i) => i.label)).toEqual([
        'Fully insured',
        'Trained, uniformed crews',
        'Chilliwack to Abbotsford',
        '[YEARS] years in business',
      ]);
    }
    expect(resolveTrustStrip(null).map((i) => i.icon)).toEqual(['shield-check', 'user', 'map-pin', 'calendar']);
  });
  it('CMS items replace the fallback, so the real number can be set in Sanity', () => {
    const r = resolveTrustStrip([...TRUST_FALLBACK.slice(0, 3).map((i) => ({ label: i.label, icon: i.icon })), { label: '15 years in business', icon: 'calendar' }]);
    expect(r).toHaveLength(4);
    expect(r[3]).toMatchObject({ label: '15 years in business', icon: 'calendar' });
  });
  it('defaults an unknown or missing icon to the shield', () => {
    expect(resolveTrustStrip([{ label: 'A', icon: 'nope' }, { label: 'B' }]).map((i) => i.icon)).toEqual(['shield-check', 'shield-check']);
  });
});

import { describe, expect, it } from 'vitest';
import { resolveTrustStrip, TRUST_FALLBACK } from '../../src/lib/truststrip';

describe('resolveTrustStrip', () => {
  it('uses the built-in three items when the CMS array is empty or missing', () => {
    for (const input of [null, undefined, [], [null], [{ label: '  ' }]]) {
      expect(resolveTrustStrip(input).map((i) => i.label)).toEqual([
        'Fully insured',
        'Trained, uniformed crews',
        'Chilliwack to Abbotsford',
      ]);
    }
    expect(resolveTrustStrip(null).map((i) => i.icon)).toEqual(['shield-check', 'user', 'map-pin']);
  });
  it('CMS items replace the fallback, including a 4th calendar item', () => {
    const r = resolveTrustStrip([
      ...TRUST_FALLBACK.map((i) => ({ label: i.label, icon: i.icon })),
      { label: '15 years in business', icon: 'calendar' },
    ]);
    expect(r).toHaveLength(4);
    expect(r[3]).toMatchObject({ label: '15 years in business', icon: 'calendar' });
  });
  it('defaults an unknown or missing icon to the shield', () => {
    expect(resolveTrustStrip([{ label: 'A', icon: 'nope' }, { label: 'B' }]).map((i) => i.icon)).toEqual(['shield-check', 'shield-check']);
  });
  it('never contains placeholder text', () => {
    expect(TRUST_FALLBACK.map((i) => i.label).join(' ')).not.toMatch(/\[|replace/i);
  });
});

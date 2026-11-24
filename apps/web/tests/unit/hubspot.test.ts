import { describe, expect, it } from 'vitest';
import { toHubSpotPayload } from '../../src/lib/hubspot';

const ctx = { pageUri: 'https://x.test/contact-us/', pageName: 'Contact' };
const base = { fullName: 'Sam Lee', phone: '555-0100', email: 'a@b.co', service: 'Lawn', message: 'hi' };
const val = (p: ReturnType<typeof toHubSpotPayload>, name: string) => p.fields.find((f) => f.name === name)?.value;

describe('toHubSpotPayload', () => {
  it('splits the name at the first space', () => {
    const p = toHubSpotPayload({ ...base, fullName: 'Sam van der Lee' }, ctx);
    expect(val(p, 'firstname')).toBe('Sam');
    expect(val(p, 'lastname')).toBe('van der Lee');
  });
  it('gives an empty lastname for a single word', () => {
    expect(val(toHubSpotPayload({ ...base, fullName: 'Sam' }, ctx), 'lastname')).toBe('');
  });
  it('maps contact fields and context', () => {
    const p = toHubSpotPayload(base, { ...ctx, hutk: 'tok' });
    expect(val(p, 'phone')).toBe('555-0100');
    expect(val(p, 'email')).toBe('a@b.co');
    expect(val(p, 'service_of_interest')).toBe('Lawn');
    expect(val(p, 'message')).toBe('hi');
    expect(p.context).toEqual({ pageUri: ctx.pageUri, pageName: ctx.pageName, hutk: 'tok' });
  });
  it('passes the visitor IP in context when known', () => {
    const p = toHubSpotPayload(base, { ...ctx, ipAddress: '203.0.113.7' });
    expect(p.context.ipAddress).toBe('203.0.113.7');
    expect('ipAddress' in toHubSpotPayload(base, ctx).context).toBe(false);
  });

  it('omits hutk when absent', () => {
    expect(toHubSpotPayload(base, ctx).context).not.toHaveProperty('hutk');
  });
});

import { describe, expect, it } from 'vitest';
import { RESERVED_SLUGS, isReservedSlug, requireAltText } from '../lib/validation';

describe('isReservedSlug', () => {
  it('flags reserved slugs', () => {
    expect(isReservedSlug('projects')).toBe(true);
    for (const s of ['services', 'contact-us', 'privacy', 'terms']) {
      expect(RESERVED_SLUGS).toContain(s);
    }
  });
  it('allows normal project slugs', () => {
    expect(isReservedSlug('willow-creek-retreat')).toBe(false);
  });
  it('is case-insensitive', () => {
    expect(isReservedSlug('API')).toBe(true);
  });
});

describe('requireAltText', () => {
  it('rejects empty and missing alt', () => {
    expect(requireAltText('')).not.toBe(true);
    expect(requireAltText('   ')).not.toBe(true);
    expect(requireAltText(undefined)).not.toBe(true);
  });
  it('accepts real alt text', () => {
    expect(requireAltText('Cedar privacy fence')).toBe(true);
  });
});

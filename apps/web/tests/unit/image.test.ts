import { describe, expect, it } from 'vitest';
import { buildSrcSet, urlFor } from '../../src/lib/image';

const source = { _type: 'image', asset: { _ref: 'image-abc123-2000x1000-jpg', _type: 'reference' } };

describe('image', () => {
  it('buildSrcSet returns 5 default entries ending 1920w', () => {
    const entries = buildSrcSet(source).split(', ');
    expect(entries).toHaveLength(5);
    expect(entries[4].endsWith(' 1920w')).toBe(true);
    expect(entries[0].endsWith(' 480w')).toBe(true);
  });
  it('requests auto format and width', () => {
    const entry = buildSrcSet(source, [480]);
    expect(entry).toContain('auto=format');
    expect(entry).toContain('w=480');
  });
  it('urlFor builds a cdn url', () => {
    expect(urlFor(source).url()).toContain('cdn.sanity.io/images');
  });
});

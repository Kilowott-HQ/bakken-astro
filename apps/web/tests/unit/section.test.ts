import { describe, expect, it } from 'vitest';
import { hasContent } from '../../src/lib/content';

describe('hasContent', () => {
  it('is false for null, undefined, false, empty string and empty array', () => {
    for (const v of [null, undefined, false, '', [], 0]) expect(hasContent(v)).toBe(false);
  });
  it('is true for non-empty values', () => {
    for (const v of ['x', [1], { a: 1 }, true, 3]) expect(hasContent(v)).toBe(true);
  });
  it('treats arrays of only nullish entries as empty', () => {
    expect(hasContent([null, undefined])).toBe(false);
  });
});

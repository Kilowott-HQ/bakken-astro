import { describe, expect, it } from 'vitest';
import { assertNoRootCollisions } from '../../src/lib/root-slugs';

describe('assertNoRootCollisions', () => {
  it('passes for distinct, non-reserved slugs', () => {
    expect(() =>
      assertNoRootCollisions([
        { _type: 'project', slug: 'cultus-lake-patio-fire-pit' },
        { _type: 'page', slug: 'privacy' },
      ]),
    ).not.toThrow();
  });
  it('throws on a reserved slug', () => {
    expect(() => assertNoRootCollisions([{ _type: 'project', slug: 'projects' }])).toThrow('Root slug collision: projects');
  });
  it('throws on duplicate slugs across types', () => {
    expect(() =>
      assertNoRootCollisions([
        { _type: 'project', slug: 'privacy' },
        { _type: 'page', slug: 'privacy' },
      ]),
    ).toThrow('Root slug collision: privacy');
  });
});

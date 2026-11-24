import { describe, expect, it } from 'vitest';
import { SINGLETONS } from '../structure';

describe('structure', () => {
  it('lists the four singletons with fixed ids equal to type names', () => {
    expect(SINGLETONS.map((s) => s.id)).toEqual(['siteSettings', 'homePage', 'projectsPage', 'contactPage']);
  });
});

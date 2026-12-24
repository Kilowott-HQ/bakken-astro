import { describe, expect, it } from 'vitest';
import { SINGLETONS } from '../structure';

describe('structure', () => {
  it('lists the five singletons with fixed ids equal to type names', () => {
    expect(SINGLETONS.map((s) => s.id)).toEqual(['siteSettings', 'homePage', 'projectsPage', 'contactPage', 'careersPage']);
  });
});

describe('industry pages', () => {
  it('lists Residential, Commercial and Strata in the desk group', async () => {
    const { INDUSTRY_PAGES } = await import('../structure');
    expect(INDUSTRY_PAGES.map((i) => i.value)).toEqual(['residential', 'commercial', 'strata']);
  });
});

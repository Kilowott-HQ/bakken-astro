import { describe, expect, it } from 'vitest';
import { RESERVED_SLUGS, isReservedSlug, requireAltText, reservedSlugValidator } from '../lib/validation';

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

describe('isReservedSlug with docType', () => {
  it('lets page docs own privacy and terms', () => {
    expect(isReservedSlug('privacy', 'page')).toBe(false);
    expect(isReservedSlug('terms', 'page')).toBe(false);
  });
  it('blocks them on projects and when no type is given', () => {
    expect(isReservedSlug('privacy', 'project')).toBe(true);
    expect(isReservedSlug('terms')).toBe(true);
  });
  it('still blocks other reserved slugs on pages', () => {
    expect(isReservedSlug('projects', 'page')).toBe(true);
  });
});

describe('reservedSlugValidator', () => {
  const ctx = (fetchResult: boolean, doc: Record<string, unknown>) => {
    const calls: unknown[][] = [];
    const context = {
      document: doc,
      getClient: () => ({
        fetch: async (...args: unknown[]) => {
          calls.push(args);
          return fetchResult;
        },
      }),
    } as never;
    return { context, calls };
  };

  it('returns an error string for a duplicate', async () => {
    const { context } = ctx(true, { _id: 'a', _type: 'project' });
    expect(typeof (await reservedSlugValidator({ current: 'taken' }, context))).toBe('string');
  });
  it('passes when not taken', async () => {
    const { context } = ctx(false, { _id: 'a', _type: 'project' });
    expect(await reservedSlugValidator({ current: 'free' }, context)).toBe(true);
  });
  it('excludes both draft and published ids of the own document', async () => {
    const { context, calls } = ctx(false, { _id: 'drafts.x', _type: 'page' });
    await reservedSlugValidator({ current: 'weekly-lawn-care' }, context);
    expect(calls[0][1]).toMatchObject({ slug: 'weekly-lawn-care', draft: 'drafts.x', published: 'x' });
  });
  it('returns true for an empty slug without querying', async () => {
    const { context, calls } = ctx(true, { _id: 'a', _type: 'project' });
    expect(await reservedSlugValidator(undefined, context)).toBe(true);
    expect(await reservedSlugValidator({ current: '' }, context)).toBe(true);
    expect(calls.length).toBe(0);
  });
  it('allows privacy on a page but not on a project', async () => {
    const page = ctx(false, { _id: 'p', _type: 'page' });
    expect(await reservedSlugValidator({ current: 'privacy' }, page.context)).toBe(true);
    const proj = ctx(false, { _id: 'q', _type: 'project' });
    expect(typeof (await reservedSlugValidator({ current: 'privacy' }, proj.context))).toBe('string');
  });
});

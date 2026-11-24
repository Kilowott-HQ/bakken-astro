import { describe, expect, it } from 'vitest';
import { mediaCachePath, parseArgs } from '../lib.ts';
import { wpCategoryToCategory, wpPostToProject, wpServiceToService, type WpCategory, type WpPost } from '../transform.ts';

const cats: WpCategory[] = [
  { id: 1, slug: 'uncategorized', name: 'Uncategorized' },
  { id: 4, slug: 'hardscapes', name: 'Hardscapes' },
];
const post = (over: Partial<WpPost> = {}): WpPost => ({
  id: 56,
  slug: 'cultus-lake-patio-fire-pit',
  title: { rendered: 'Cultus Lake Patio &amp; Fire Pit' },
  content: { rendered: '<section><h1>Cultus</h1></section>' },
  categories: [4],
  featured_media: 151,
  ...over,
});
const mediaMap = new Map<number, string>([[151, 'image-abc-100x100-jpg']]);

describe('wpPostToProject', () => {
  it('keeps the slug exactly and derives the deterministic id', () => {
    const d = wpPostToProject(post(), mediaMap, { categories: cats });
    expect(d.slug.current).toBe('cultus-lake-patio-fire-pit');
    expect(d._id).toBe('project-cultus-lake-patio-fire-pit');
    expect(d.title).toBe('Cultus Lake Patio & Fire Pit');
  });
  it('maps the category reference', () => {
    expect(wpPostToProject(post(), mediaMap, { categories: cats }).category).toEqual({ _type: 'reference', _ref: 'category-hardscapes' });
  });
  it('puts the raw HTML in legacyBody', () => {
    expect(wpPostToProject(post(), mediaMap, { categories: cats }).legacyBody).toBe('<section><h1>Cultus</h1></section>');
  });
  it('gives no reference for uncategorized', () => {
    const d = wpPostToProject(post({ categories: [1] }), mediaMap, { categories: cats });
    expect(d.category).toBeUndefined();
  });
  it('maps the featured image with required alt (media alt, then media title, then project title)', () => {
    const m = (alt: string, title: string) => new Map([[151, { alt, title }]]);
    const alt = (i: Map<number, { alt: string; title: string }>) =>
      wpPostToProject(post(), mediaMap, { categories: cats, media: i }).heroImage?.alt;
    expect(alt(m('Patio', 'T'))).toBe('Patio');
    expect(alt(m('', 'Media title'))).toBe('Media title');
    expect(alt(m('', ''))).toBe('Cultus Lake Patio & Fire Pit');
    expect(wpPostToProject(post(), mediaMap, { categories: cats }).heroImage).toMatchObject({ asset: { _ref: 'image-abc-100x100-jpg' } });
  });
  it('is deterministic', () => {
    const a = wpPostToProject(post(), mediaMap, { categories: cats });
    expect(wpPostToProject(post(), mediaMap, { categories: cats })).toEqual(a);
  });
});

describe('wpServiceToService / wpCategoryToCategory', () => {
  it('builds a service with service- id and slug', () => {
    const d = wpServiceToService({ id: 92, slug: 'weekly-maintenance', title: { rendered: 'Weekly Maintenance' }, content: { rendered: '' }, featured_media: 105 }, new Map([[105, 'image-x']]));
    expect(d._id).toBe('service-weekly-maintenance');
    expect(d.slug.current).toBe('weekly-maintenance');
    expect(d.hero?.asset._ref).toBe('image-x');
  });
  it('builds a category and skips uncategorized', () => {
    expect(wpCategoryToCategory(cats[1])).toMatchObject({ _id: 'category-hardscapes', _type: 'projectCategory', title: 'Hardscapes' });
    expect(wpCategoryToCategory(cats[0])).toBeNull();
  });
});

describe('lib', () => {
  it('keys the media cache by dataset', () => {
    expect(mediaCachePath('development')).not.toBe(mediaCachePath('production'));
    expect(mediaCachePath('development')).toContain('development');
  });
  it('rejects a missing or flag-like dataset value', () => {
    expect(() => parseArgs(['--dataset', '--dry-run'])).toThrow();
    expect(() => parseArgs(['--dry-run'])).toThrow();
    expect(parseArgs(['--dataset', 'development', '--dry-run'])).toEqual({ dataset: 'development', dryRun: true });
  });
});

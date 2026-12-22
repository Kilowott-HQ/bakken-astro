import { describe, expect, it } from 'vitest';
import { vi } from 'vitest';
import { resolveSeo } from '../../src/lib/seo';

vi.stubEnv('PUBLIC_SITE_URL', 'https://example.com');

const settings: any = {
  businessName: 'Bakken Landscape',
  defaultSeo: {
    metaTitle: 'Bakken Landscape | Landscaping',
    metaDescription: 'Default description',
    ogImage: { asset: { _id: 'image-abc-100x100-jpg', url: 'https://cdn.sanity.io/images/p/d/abc-100x100.jpg' } },
  },
};

describe('resolveSeo', () => {
  it('never outputs a placeholder description', () => {
    const seed = { ...settings, defaultSeo: { ...settings.defaultSeo, metaDescription: 'Placeholder description for the site.' } };
    const d = resolveSeo({ path: '/x/', seo: { metaDescription: 'Placeholder text' } }, seed).description;
    expect(d).not.toMatch(/placeholder/i);
    expect(d.length).toBeGreaterThan(40);
  });
  it('falls back to default title when missing', () => {
    expect(resolveSeo({ path: '/' }, settings).title).toBe('Bakken Landscape | Landscaping');
  });
  it('suffixes page title with business name', () => {
    expect(resolveSeo({ title: 'Weekly Maintenance', path: '/x/' }, settings).title).toBe(
      'Weekly Maintenance | Bakken Landscape',
    );
  });
  it('prefers seo.metaTitle verbatim', () => {
    expect(resolveSeo({ seo: { metaTitle: 'Custom' } as any, title: 'T', path: '/' }, settings).title).toBe('Custom');
  });
  it('builds canonical with trailing slash and no query', () => {
    const r = resolveSeo({ path: '/services/weekly-maintenance?x=1' }, settings);
    expect(r.canonical).toBe('https://example.com/services/weekly-maintenance/');
    expect(resolveSeo({ path: '/services/weekly-maintenance/' }, settings).canonical).toBe(
      'https://example.com/services/weekly-maintenance/',
    );
  });
  it('honours canonicalOverride', () => {
    expect(resolveSeo({ seo: { canonicalOverride: 'https://other.com/a/' } as any, path: '/' }, settings).canonical).toBe(
      'https://other.com/a/',
    );
  });
  it('noindex flag', () => {
    expect(resolveSeo({ seo: { noindex: true } as any, path: '/' }, settings).noindex).toBe(true);
    expect(resolveSeo({ path: '/' }, settings).noindex).toBe(false);
  });
  it('falls back to default description and og image', () => {
    const r = resolveSeo({ path: '/' }, settings);
    expect(r.description).toBe('Default description');
    expect(r.ogImage).toContain('cdn.sanity.io');
  });
  it('works when defaultSeo is missing', () => {
    const r = resolveSeo({ path: '/' }, { businessName: 'Acme' } as any);
    expect(r.title).toBe('Acme');
    expect(r.description).toMatch(/Chilliwack and the Fraser Valley/);
    expect(r.ogImage).toBeNull();
    expect(resolveSeo({ path: '/' }, {} as any).title).toBe('Bakken Landscape');
  });
});

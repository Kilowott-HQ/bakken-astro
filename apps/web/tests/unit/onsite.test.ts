import { describe, expect, it } from 'vitest';
import { ON_SITE_FALLBACK, resolveOnSite } from '../../src/lib/onsite';

const img = { alt: 'Crew mowing', asset: { _id: 'image-abc-800x600-jpg', url: 'https://cdn.sanity.io/x.jpg' } } as never;

describe('resolveOnSite', () => {
  it('renders nothing without items', () => {
    expect(resolveOnSite(null)).toBeNull();
    expect(resolveOnSite({ heading: 'x', items: [] })).toBeNull();
    expect(resolveOnSite({ items: [null] })).toBeNull();
  });
  it('skips items without a title or an image (no empty frames)', () => {
    expect(resolveOnSite({ items: [{ title: 'No image' }, { image: img }, { title: '  ', image: img }] })).toBeNull();
  });
  it('uses the client wording when heading and intro are empty', () => {
    const r = resolveOnSite({ items: [{ title: 'Commercial lawn care', note: 'weekly, in season', image: img }] });
    expect(r?.heading).toBe('On site, every week');
    expect(r?.text).toBe(ON_SITE_FALLBACK.text);
    expect(r?.items[0]).toMatchObject({ title: 'Commercial lawn care', note: 'weekly, in season' });
  });
  it('CMS heading and text win; note is optional', () => {
    const r = resolveOnSite({ heading: 'Our crews', text: 'Hi.', items: [{ title: 'A', image: img }] });
    expect(r?.heading).toBe('Our crews');
    expect(r?.text).toBe('Hi.');
    expect(r?.items[0].note).toBeNull();
  });
  it('never contains placeholder text', () => {
    expect(JSON.stringify(ON_SITE_FALLBACK)).not.toMatch(/replace with|\[/i);
  });
});

import { describe, expect, it } from 'vitest';
import {
  breadcrumbLd,
  faqLd,
  localBusinessLd,
  projectLd,
  reviewsLd,
  serializeJsonLd,
  serviceLd,
} from '../../src/lib/jsonld';

const SITE = 'https://www.bakkenlandscape.com';

const settings: any = {
  businessName: 'Test Landscaping Co',
  phone: '(555) 010-0000',
  email: 'info@example.com',
  address: { street: '1 Test St', city: 'Testville', region: 'MN', postalCode: '55000', country: 'US' },
  rating: { value: 4.9, count: 480, verified: true },
  serviceAreaTowns: ['Testville', 'Sampleton'],
  defaultSeo: { ogImage: { asset: { url: 'https://cdn.example.com/og.jpg' } } },
};

describe('localBusinessLd', () => {
  it('omits aggregateRating when unverified', () => {
    const ld: any = localBusinessLd({ ...settings, rating: { value: 4.9, count: 480, verified: false } });
    expect('aggregateRating' in ld).toBe(false);
  });
  it('includes aggregateRating when verified', () => {
    const ld: any = localBusinessLd(settings);
    expect(ld.aggregateRating.ratingValue).toBe(4.9);
    expect(ld.aggregateRating.reviewCount).toBe(480);
    expect(ld.aggregateRating.bestRating).toBe(5);
  });
  it('has type, id, towns and no empty values', () => {
    const ld: any = localBusinessLd({ ...settings, email: '', defaultSeo: null });
    expect(ld['@type']).toBe('LandscapingBusiness');
    expect(ld['@id']).toBe(SITE + '/#business');
    expect(ld.areaServed).toEqual([
      { '@type': 'City', name: 'Testville' },
      { '@type': 'City', name: 'Sampleton' },
    ]);
    expect(ld.address['@type']).toBe('PostalAddress');
    expect('email' in ld).toBe(false);
    expect('image' in ld).toBe(false);
    expect(JSON.stringify(ld)).not.toMatch(/undefined|""/);
  });
});

describe('faqLd', () => {
  it('returns null for empty', () => {
    expect(faqLd([])).toBeNull();
  });
  it('builds FAQPage', () => {
    const ld: any = faqLd([{ question: 'Q?', answerText: 'A.' }]);
    expect(ld['@type']).toBe('FAQPage');
    expect(ld.mainEntity[0].acceptedAnswer.text).toBe('A.');
  });
});

describe('reviewsLd', () => {
  const t = (o: object) => ({ quote: 'Great work', attribution: 'Pat Example', rating: 5, verified: true, ...o });
  it('only includes verified reviews', () => {
    const ld: any = reviewsLd([t({}), t({ verified: false, attribution: 'Other Person' })] as any, settings);
    expect(ld.review).toHaveLength(1);
    expect(ld['@id']).toBe(SITE + '/#business');
    expect(ld.review[0].author.name).toBe('Pat Example');
  });
  it('skips missing attribution and returns null when none', () => {
    expect(reviewsLd([t({ attribution: null })] as any, settings)).toBeNull();
    expect(reviewsLd([t({ verified: false })] as any, settings)).toBeNull();
    expect(reviewsLd([], settings)).toBeNull();
  });
});

describe('breadcrumbLd', () => {
  it('is 1-based with trailing slashes', () => {
    const ld: any = breadcrumbLd(
      [{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }, { name: 'Lawn', path: '/services/lawn' }],
      SITE,
    );
    expect(ld.itemListElement.map((i: any) => i.position)).toEqual([1, 2, 3]);
    for (const i of ld.itemListElement) expect(i.item.endsWith('/')).toBe(true);
    expect(ld.itemListElement[1].item).toBe(SITE + '/services/');
  });
});

describe('serviceLd', () => {
  it('builds Service', () => {
    const ld: any = serviceLd({ title: 'Lawn Care', slug: 'lawn-care', shortDescription: 'Mowing.' } as any, settings);
    expect(ld['@type']).toBe('Service');
    expect(ld.serviceType).toBe('Lawn Care');
    expect(ld.url).toBe(SITE + '/services/lawn-care/');
    expect(ld.provider).toEqual({ '@id': SITE + '/#business' });
    expect(ld.areaServed).toHaveLength(2);
  });
});

describe('projectLd', () => {
  it('builds CreativeWork', () => {
    const ld: any = projectLd(
      {
        title: 'Patio',
        slug: 'patio',
        location: 'Testville',
        brief: [{ _type: 'block', _key: 'a', children: [{ _type: 'span', _key: 'b', text: 'A nice patio.' }] }],
        heroImage: { asset: { _id: 'image-abc123-800x600-jpg', url: 'https://cdn.sanity.io/images/proj/ds/abc123-800x600.jpg' } },
      } as any,
      settings,
    );
    expect(ld['@type']).toBe('CreativeWork');
    expect(ld.url).toBe(SITE + '/patio/');
    expect(ld.description).toBe('A nice patio.');
    expect(ld.locationCreated).toEqual({ '@type': 'Place', name: 'Testville' });
    expect(ld.creator).toEqual({ '@id': SITE + '/#business' });
    expect(ld.image).toContain('w=1200');
  });
});

describe('serializeJsonLd', () => {
  it('escapes script-breaking characters and round-trips', () => {
    const desc = '</script><script>alert(1)</script> & > \u2028\u2029';
    const out = serializeJsonLd({ description: desc });
    expect(out).not.toContain('</script');
    expect(out).not.toMatch(/[<>&\u2028\u2029]/);
    expect(JSON.parse(out).description).toBe(desc);
  });
});

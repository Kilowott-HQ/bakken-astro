import { toPlainText } from '@portabletext/toolkit';
import type { PortableTextBlock } from '@portabletext/types';
import type {
  PROJECT_BY_SLUG_QUERY_RESULT,
  SERVICE_BY_SLUG_QUERY_RESULT,
  SETTINGS_QUERY_RESULT,
} from '../sanity.types';
import { urlFor } from './image';
import { siteUrl } from './seo';
import { GOOGLE_RATING_VALUE, GOOGLE_REVIEW_COUNT } from './rating';

type Settings = Partial<NonNullable<SETTINGS_QUERY_RESULT>>;
type Service = Pick<NonNullable<SERVICE_BY_SLUG_QUERY_RESULT>, 'title' | 'slug' | 'shortDescription'>;
type Project = Pick<
  NonNullable<PROJECT_BY_SLUG_QUERY_RESULT>,
  'title' | 'slug' | 'location' | 'brief' | 'heroImage'
>;
export interface ReviewInput {
  quote?: string | null;
  attribution?: string | null;
  rating?: number | null;
  verified?: boolean | null;
}
export interface FaqInput {
  question: string;
  answerText: string;
}
export interface BreadcrumbItem {
  name: string;
  path: string;
}

type Json = Record<string, unknown>;

const SCHEMA = 'https://schema.org';

/** Drops null/undefined/empty-string/empty-array/empty-object-free keys. */
function compact<T extends Json>(obj: T): Json {
  const out: Json = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null || v === '') continue;
    if (Array.isArray(v) && v.length === 0) continue;
    out[k] = v;
  }
  return out;
}

function withSlash(path: string): string {
  let p = path.split(/[?#]/)[0] || '/';
  if (!p.startsWith('/')) p = '/' + p;
  return p.endsWith('/') ? p : p + '/';
}

const businessId = (site: string) => `${site}/#business`;

function areaServed(settings: Settings) {
  const towns = (settings.serviceAreaTowns ?? []).filter(Boolean);
  return towns.map((name) => ({ '@type': 'City', name }));
}

/** JSON-stringify safe for embedding inside a <script> element. */
export function serializeJsonLd(data: object): string {
  const BS = String.fromCharCode(92);
  return JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, (c) => BS + 'u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
}

export function localBusinessLd(settings: Settings): Json {
  const site = siteUrl();
  const a = settings.address;
  const address = a
    ? compact({
        '@type': 'PostalAddress',
        streetAddress: a.street,
        addressLocality: a.city,
        addressRegion: a.region,
        postalCode: a.postalCode,
        addressCountry: a.country,
      })
    : null;
  const image = settings.defaultSeo?.ogImage?.asset?.url;
  const r = settings.rating;
  const aggregateRating =
    r?.verified === true
      ? { '@type': 'AggregateRating', ratingValue: GOOGLE_RATING_VALUE, reviewCount: GOOGLE_REVIEW_COUNT, bestRating: 5 }
      : null;

  return compact({
    '@context': SCHEMA,
    '@type': 'LandscapingBusiness',
    '@id': businessId(site),
    name: settings.businessName,
    url: site + '/',
    telephone: settings.phone,
    email: settings.email,
    address: address && Object.keys(address).length > 1 ? address : null,
    areaServed: areaServed(settings),
    image,
    logo: image,
    aggregateRating,
  });
}

export function serviceLd(service: Service, settings: Settings): Json {
  const site = siteUrl();
  return compact({
    '@context': SCHEMA,
    '@type': 'Service',
    name: service.title,
    description: service.shortDescription,
    serviceType: service.title,
    provider: { '@id': businessId(site) },
    areaServed: areaServed(settings),
    url: service.slug ? `${site}/services/${service.slug}/` : null,
  });
}

export function faqLd(faqs: FaqInput[]): Json | null {
  const items = faqs.filter((f) => f.question && f.answerText);
  if (items.length === 0) return null;
  return {
    '@context': SCHEMA,
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answerText },
    })),
  };
}

export function breadcrumbLd(items: BreadcrumbItem[], site: string = siteUrl()): Json {
  const base = site.replace(/\/+$/, '');
  return {
    '@context': SCHEMA,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: base + withSlash(it.path),
    })),
  };
}

export function projectLd(project: Project, _settings?: Settings): Json {
  const site = siteUrl();
  const description = project.brief?.length ? toPlainText(project.brief as PortableTextBlock[]) : null;
  const image = project.heroImage?.asset
    ? urlFor(project.heroImage as Parameters<typeof urlFor>[0]).width(1200).url()
    : null;
  return compact({
    '@context': SCHEMA,
    '@type': 'CreativeWork',
    name: project.title,
    description,
    url: project.slug ? `${site}/${project.slug}/` : null,
    image,
    locationCreated: project.location ? { '@type': 'Place', name: project.location } : null,
    creator: { '@id': businessId(site) },
  });
}

/** Reviews for the business; verified testimonials with an attribution only. Null when none. */
export function reviewsLd(testimonials: ReviewInput[], _settings?: Settings): Json | null {
  const site = siteUrl();
  const review = testimonials
    .filter((t) => t.verified === true && t.attribution && t.quote)
    .map((t) =>
      compact({
        '@type': 'Review',
        reviewBody: t.quote,
        author: { '@type': 'Person', name: t.attribution },
        reviewRating:
          t.rating != null ? { '@type': 'Rating', ratingValue: t.rating, bestRating: 5 } : null,
      }),
    );
  if (review.length === 0) return null;
  return { '@context': SCHEMA, '@type': 'LandscapingBusiness', '@id': businessId(site), review };
}

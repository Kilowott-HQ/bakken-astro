import type {
  HOME_QUERY_RESULT,
  PROJECTS_QUERY_RESULT,
  PROJECT_BY_SLUG_QUERY_RESULT,
  SERVICES_QUERY_RESULT,
  SERVICE_BY_SLUG_QUERY_RESULT,
  SETTINGS_QUERY_RESULT,
} from '../sanity.types';

type Home = NonNullable<HOME_QUERY_RESULT>;
type ServiceDetail = NonNullable<SERVICE_BY_SLUG_QUERY_RESULT>;
type ProjectDetail = NonNullable<PROJECT_BY_SLUG_QUERY_RESULT>;

/** Projected image (alt, crop, hotspot, expanded asset with metadata) as returned by every query. */
export type ImageWithAlt = NonNullable<NonNullable<Home['hero']>['image']>;
export type IconImage = NonNullable<NonNullable<Home['trustBar']>[number]['icon']>;

export type SiteSettings = NonNullable<SETTINGS_QUERY_RESULT>;
export type Rating = SiteSettings['rating'];
export type Badge = NonNullable<Home['trustBar']>[number];
export type ServiceSummary = SERVICES_QUERY_RESULT[number];
export type Step = NonNullable<Home['steps']>[number];
export type Testimonial = NonNullable<Home['testimonials']>[number];
export type FaqItem = NonNullable<Home['faqs']>[number];
export type PortableTextBlocks = NonNullable<FaqItem['answer']>;
// Service items carry an optional per-item photo; project scope items reuse the shape without one.
export type IncludedItem = Omit<NonNullable<ServiceDetail['includedItems']>[number], 'image'> & {
  image?: NonNullable<ServiceDetail['includedItems']>[number]['image'];
};
export type Stat = NonNullable<ProjectDetail['stats']>[number];
export type ProjectSummary = PROJECTS_QUERY_RESULT[number];

import { defineQuery } from 'groq';

export const SETTINGS_QUERY = defineQuery(
  `*[_type == "siteSettings"][0]{ businessName, phone, email, address, hours, rating, trustBadges[]{ _key, label, icon{ asset->{ _id, url } } }, certificationLogos[]{ _key, alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, serviceAreaTowns, socialLinks[]{ _key, label, url }, footerText, defaultSeo{ metaTitle, metaDescription, canonicalOverride, noindex, ogImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, hubspotPortalId, hubspotFormGuid }`,
);

export const HOME_QUERY = defineQuery(
  `*[_type == "homePage"][0]{ trustBar[]{ _key, label, icon{ asset->{ _id, url } } }, hero{ eyebrow, headline, sub, primaryCtaLabel, primaryCtaHref, secondaryCtaLabel, secondaryCtaHref, trustPoints, image{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, servicesEyebrow, servicesHeading, servicesText, services[]->{ _id, title, "slug": slug.current, eyebrow, shortDescription, hero{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, audiencesEyebrow, audienceHeading, audiences[]{ _key, eyebrow, title, text }, stepsEyebrow, stepsHeading, stepsText, steps[]{ _key, title, duration, text }, about{ eyebrow, heading, text, reasons[]{ _key, title, text }, guaranteeTitle, guaranteeText, image{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, ourWorkEyebrow, ourWorkHeading, ourWorkText, ourWorkServices, ourWorkProject->{ _id, title, "slug": slug.current, category->{ title, "slug": slug.current }, location, duration, heroImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, beforeImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, afterImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, testimonialsEyebrow, testimonialsHeading, testimonials[]->{ _id, quote, attribution, locationOrType, rating, verified, videoUrl, videoThumbnail{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, badgeStrip[]{ _key, label, icon{ asset->{ _id, url } } }, serviceAreaEyebrow, serviceAreaHeading, serviceAreaText, faqs[]->{ _id, question, answer, tags }, faqEyebrow, faqHeading, faqBadges, contactEyebrow, contactHeading, contactText, contactArea, contactNote, contactRatingLabel, seo{ metaTitle, metaDescription, canonicalOverride, noindex, ogImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } } }`,
);

export const SERVICES_QUERY = defineQuery(
  `*[_type == "service"] | order(order asc){ _id, title, "slug": slug.current, order, eyebrow, shortDescription, hero{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }`,
);

export const SERVICE_BY_SLUG_QUERY = defineQuery(
  `*[_type == "service" && slug.current == $slug][0]{ _id, title, "slug": slug.current, order, eyebrow, shortDescription, hero{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, includedItems[]{ _key, title, text, icon{ asset->{ _id, url } } }, steps[]{ _key, title, duration, text }, testimonials[]->{ _id, quote, attribution, locationOrType, rating, verified, videoUrl, videoThumbnail{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, faqs[]->{ _id, question, answer, tags }, projectsHeading, projectsText, relatedProjects[]->{ _id, title, "slug": slug.current, category->{ title, "slug": slug.current }, location, duration, heroImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, ctaHeading, ctaText, seo{ metaTitle, metaDescription, canonicalOverride, noindex, ogImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } } }`,
);

export const PROJECTS_QUERY = defineQuery(
  `*[_type == "project"] | order(_createdAt desc){ _id, title, "slug": slug.current, category->{ title, "slug": slug.current }, location, duration, heroImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }`,
);

export const PROJECT_BY_SLUG_QUERY = defineQuery(
  `*[_type == "project" && slug.current == $slug][0]{ _id, title, "slug": slug.current, category->{ title, "slug": slug.current }, location, duration, heroImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, brief, gallery[]{ _key, alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, beforeImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, afterImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, scopeOfWork, phases[]{ _key, title, duration, text }, stats[]{ _key, value, label }, testimonial->{ _id, quote, attribution, locationOrType, rating, verified, videoUrl, videoThumbnail{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, seo{ metaTitle, metaDescription, canonicalOverride, noindex, ogImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } } }`,
);

export const PROJECTS_PAGE_QUERY = defineQuery(
  `*[_type == "projectsPage"][0]{ heroHeading, heroText, heroImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, statsHeading, stats[]{ _key, value, label }, stepsHeading, steps[]{ _key, title, duration, text }, faqs[]->{ _id, question, answer, tags }, seo{ metaTitle, metaDescription, canonicalOverride, noindex, ogImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } } }`,
);

export const CONTACT_PAGE_QUERY = defineQuery(
  `*[_type == "contactPage"][0]{ heroHeading, heroText, heroImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, statsHeading, stats[]{ _key, value, label }, stepsHeading, steps[]{ _key, title, duration, text }, faqs[]->{ _id, question, answer, tags }, seo{ metaTitle, metaDescription, canonicalOverride, noindex, ogImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } } }`,
);

export const PAGE_BY_SLUG_QUERY = defineQuery(
  `*[_type == "page" && slug.current == $slug][0]{ _id, title, "slug": slug.current, body, seo{ metaTitle, metaDescription, canonicalOverride, noindex, ogImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } } }`,
);

export const ALL_ROOT_SLUGS_QUERY = defineQuery(
  `*[_type in ["project", "page"] && defined(slug.current)]{ _type, "slug": slug.current }`,
);

/** Maps each query string to its export name (used by fixture mode). */
export const QUERY_NAMES: Map<string, string> = new Map<string, string>([
  [SETTINGS_QUERY, 'SETTINGS_QUERY'],
  [HOME_QUERY, 'HOME_QUERY'],
  [SERVICES_QUERY, 'SERVICES_QUERY'],
  [SERVICE_BY_SLUG_QUERY, 'SERVICE_BY_SLUG_QUERY'],
  [PROJECTS_QUERY, 'PROJECTS_QUERY'],
  [PROJECT_BY_SLUG_QUERY, 'PROJECT_BY_SLUG_QUERY'],
  [PROJECTS_PAGE_QUERY, 'PROJECTS_PAGE_QUERY'],
  [CONTACT_PAGE_QUERY, 'CONTACT_PAGE_QUERY'],
  [PAGE_BY_SLUG_QUERY, 'PAGE_BY_SLUG_QUERY'],
  [ALL_ROOT_SLUGS_QUERY, 'ALL_ROOT_SLUGS_QUERY'],
]);

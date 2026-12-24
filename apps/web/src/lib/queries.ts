import { defineQuery } from 'groq';

export const SETTINGS_QUERY = defineQuery(
  `*[_type == "siteSettings"][0]{ businessName, phone, email, address, hours, rating{ value, count, label, reviewsUrl, verified }, trustBadges[]{ _key, label, icon{ asset->{ _id, url } } }, certificationLogos[]{ _key, alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, serviceAreaImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, serviceAreaTowns, ctaLabels{ quote, seeIncluded, seeBeforeAfter, seeFeatured, clientLabel }, socialLinks[]{ _key, label, url }, footerText, monthlyPlanMessage, footerCredit, credentialBadges[]{ _key, label, icon{ asset->{ _id, url } } }, formLabels{ fullName, phone, email, service, servicePlaceholder, message }, reviewAvatars[]{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, quoteEyebrow, quoteHeading, quoteSubmitLabel, quoteNote, footerBadges, contactRegion, companyLinks[]{ _key, label, href }, formMessages{ success, error, noScript }, defaultSeo{ metaTitle, metaDescription, canonicalOverride, noindex, ogImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, hubspotPortalId, hubspotFormGuid }`,
);

export const HOME_QUERY = defineQuery(
  `*[_type == "homePage"][0]{ trustBar[]{ _key, label, icon{ asset->{ _id, url } } }, hero{ eyebrow, headline, sub, primaryCtaLabel, primaryCtaHref, secondaryCtaLabel, secondaryCtaHref, trustPoints, image{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, trustStrip[]{ _key, label, icon }, photoStrip[]{ _key, caption, image{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, servicesEyebrow, servicesHeading, servicesText, services[]->{ _id, title, "slug": slug.current, eyebrow, shortDescription, hero{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, audiencesEyebrow, audiencesText, audienceHeading, audiences[]{ _key, eyebrow, title, text, image{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, maintenanceEyebrow, maintenanceHeading, maintenanceText, maintenanceServices[]{ _key, title, text, icon, href }, stepsEyebrow, stepsHeading, stepsText, steps[]{ _key, title, duration, text }, about{ eyebrow, heading, text, ctaLabel, ctaHref, reasons[]{ _key, title, text }, guaranteeTitle, guaranteeText, image{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, onSiteHeading, onSiteText, onSiteItems[]{ _key, title, note, image{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, ourWorkEyebrow, ourWorkHeading, ourWorkText, ourWorkServices, ourWorkProject->{ _id, title, "slug": slug.current, category->{ title, "slug": slug.current }, location, duration, heroImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, beforeImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, afterImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, testimonialsEyebrow, testimonialsHeading, testimonials[defined(@->_id)]->{ _id, quote, attribution, locationOrType, rating, verified, videoUrl, videoThumbnail{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, badgeStrip[]{ _key, label, icon{ asset->{ _id, url } } }, serviceAreaEyebrow, serviceAreaHeading, serviceAreaText, faqs[]->{ _id, question, answer, tags }, faqEyebrow, faqHeading, faqBadges, contactEyebrow, contactHeading, contactText, contactArea, contactNote, contactQuote, contactRatingLabel, seo{ metaTitle, metaDescription, canonicalOverride, noindex, ogImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } } }`,
);

export const SERVICES_QUERY = defineQuery(
  `*[_type == "service"] | order(order asc){ _id, title, "slug": slug.current, order, eyebrow, shortDescription, hero{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }`,
);

export const SERVICE_BY_SLUG_QUERY = defineQuery(
  `*[_type == "service" && slug.current == $slug][0]{ _id, title, "slug": slug.current, order, eyebrow, shortDescription, hero{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, heroText, heroTrustPoints, heroNotes, includedEyebrow, includedHeading, includedText, includedItems[]{ _key, title, text, icon{ asset->{ _id, url } }, image{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, stepsEyebrow, stepsHeading, stepsText, steps[]{ _key, title, duration, text }, testimonialsEyebrow, testimonialsHeading, testimonials[defined(@->_id)]->{ _id, quote, attribution, locationOrType, rating, verified, videoUrl, videoThumbnail{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, faqEyebrow, faqHeading, faqBadges, faqs[]->{ _id, question, answer, tags }, exploreEyebrow, exploreHeading, exploreText, areaEyebrow, areaHeading, areaText, projectsEyebrow, projectsHeading, projectsText, relatedProjects[]->{ _id, title, "slug": slug.current, summary, category->{ title, "slug": slug.current }, location, duration, heroImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, ctaEyebrow, ctaHeading, ctaText, ctaNote, seo{ metaTitle, metaDescription, canonicalOverride, noindex, ogImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } } }`,
);

export const INDUSTRY_PAGE_BY_SLUG_QUERY = defineQuery(
  `*[_type == "industryPage" && industry == $slug][0]{ _id, industry, eyebrow, heading, lead, servicesHeading, servicesText, services[]{ _key, title, text, href }, expectHeading, expect, fitHeading, fit }`
);

export const TESTIMONIALS_QUERY = defineQuery(
  `*[_type == "testimonial" && defined(quote)] | order(_createdAt desc){ _id, quote, attribution, locationOrType, rating, verified, videoUrl, videoThumbnail{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }`,
);

export const PROJECTS_QUERY = defineQuery(
  `*[_type == "project"] | order(_createdAt desc){ _id, title, "slug": slug.current, summary, category->{ title, "slug": slug.current }, location, duration, heroImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }`,
);

export const PROJECT_BY_SLUG_QUERY = defineQuery(
  `*[_type == "project" && slug.current == $slug][0]{ _id, title, "slug": slug.current, eyebrow, summary, heroText, client, completed, category->{ title, "slug": slug.current }, location, duration, heroImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, heroBadges, briefEyebrow, briefHeading, brief, briefImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, galleryEyebrow, galleryHeading, galleryText, gallery[]{ _key, alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, beforeAfterEyebrow, beforeAfterHeading, beforeAfterText, beforeAfterServices, beforeImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, afterImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, scopeEyebrow, scopeHeading, scopeText, scopeImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, scopeOfWork[]{ _key, title, text, icon{ asset->{ _id, url } } }, phasesEyebrow, phasesHeading, phasesText, phases[]{ _key, title, duration, text }, statsEyebrow, statsHeading, statsText, stats[]{ _key, value, label }, testimonialEyebrow, testimonialHeading, testimonial->{ _id, quote, attribution, locationOrType, rating, verified, videoUrl, videoThumbnail{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, moreEyebrow, moreHeading, moreText, ctaEyebrow, ctaHeading, ctaText, ctaNote, seo{ metaTitle, metaDescription, canonicalOverride, noindex, ogImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } } }`,
);

export const PROJECTS_PAGE_QUERY = defineQuery(
  `*[_type == "projectsPage"][0]{ heroEyebrow, heroHeading, heroText, heroImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, heroTrustPoints, filterAllLabel, filterLabel, featuredProject->{ _id, title, "slug": slug.current, category->{ title, "slug": slug.current }, location, duration, heroImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, beforeImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, afterImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, featuredEyebrow, featuredHeading, featuredText, featuredServices, statsEyebrow, statsHeading, statsText, stats[]{ _key, value, label }, testimonialsEyebrow, testimonialsHeading, testimonials[defined(@->_id)]->{ _id, quote, attribution, locationOrType, rating, verified, videoUrl, videoThumbnail{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } }, faqEyebrow, faqHeading, faqBadges, faqs[]->{ _id, question, answer, tags }, ctaEyebrow, ctaHeading, ctaText, ctaNote, seo{ metaTitle, metaDescription, canonicalOverride, noindex, ogImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } } }`,
);

export const CONTACT_PAGE_QUERY = defineQuery(
  `*[_type == "contactPage"][0]{ heroImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } }, heroEyebrow, heroHeading, heroText, area, pullQuote, notes, formHeading, formNote, stepsEyebrow, stepsHeading, stepsText, steps[]{ _key, title, duration, text }, faqEyebrow, faqHeading, faqBadges, faqs[]->{ _id, question, answer, tags }, footnote, seo{ metaTitle, metaDescription, canonicalOverride, noindex, ogImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } } }`,
);

export const CAREERS_PAGE_QUERY = defineQuery(
  `*[_type == "careersPage"][0]{ heroEyebrow, heroHeading, heroText, whyHeading, whyText, whyPoints, roles[]{ _key, title, type, location, summary, applyEmail, applyLink }, emptyHeading, emptyText, ctaHeading, ctaText, seo{ metaTitle, metaDescription, canonicalOverride, noindex, ogImage{ alt, crop, hotspot, asset->{ _id, url, metadata{ lqip, dimensions{ width, height } } } } } }`,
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
  [INDUSTRY_PAGE_BY_SLUG_QUERY, 'INDUSTRY_PAGE_BY_SLUG_QUERY'],
  [TESTIMONIALS_QUERY, 'TESTIMONIALS_QUERY'],
  [PROJECTS_QUERY, 'PROJECTS_QUERY'],
  [PROJECT_BY_SLUG_QUERY, 'PROJECT_BY_SLUG_QUERY'],
  [PROJECTS_PAGE_QUERY, 'PROJECTS_PAGE_QUERY'],
  [CONTACT_PAGE_QUERY, 'CONTACT_PAGE_QUERY'],
  [CAREERS_PAGE_QUERY, 'CAREERS_PAGE_QUERY'],
  [PAGE_BY_SLUG_QUERY, 'PAGE_BY_SLUG_QUERY'],
  [ALL_ROOT_SLUGS_QUERY, 'ALL_ROOT_SLUGS_QUERY'],
]);

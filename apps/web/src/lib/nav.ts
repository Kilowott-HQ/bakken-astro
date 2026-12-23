/**
 * Site navigation and the copy shared by the new pages.
 * Menu order and labels follow "Bakken Landscape — Homepage Sample.pdf": Services, Industries,
 * Service Areas, About, Testimonials, Contact. Page copy marked PDF is the sample's own wording;
 * anything the CMS supplies (siteSettings.monthlyPlanMessage, homePage.audiences, homePage.about, ...) wins over it.
 */
export interface NavChild {
  label: string;
  href: string;
}
export interface NavItem extends NavChild {
  children?: NavChild[];
}

export interface Industry {
  slug: 'residential' | 'commercial' | 'strata';
  /** Menu / footer label. */
  label: string;
  /** Page H1 (the PDF's card link text: "Residential maintenance"). */
  title: string;
  /** Index of the matching card in homePage.audiences. */
  audienceIndex: number;
  /** PDF card text, used only when homePage.audiences has none. */
  fallbackText: string;
}

export const INDUSTRIES: readonly Industry[] = [
  {
    slug: 'residential',
    label: 'Residential',
    title: 'Residential maintenance',
    audienceIndex: 0,
    fallbackText: 'Your yard kept tidy every week without the effort. Same crew, set visit day, no surprises.', // PDF
  },
  {
    slug: 'commercial',
    label: 'Commercial',
    title: 'Commercial maintenance',
    audienceIndex: 1,
    fallbackText: 'A professional appearance, safe walkways, and predictable scheduling across every site you manage.', // PDF
  },
  {
    slug: 'strata',
    label: 'Strata',
    title: 'Strata maintenance',
    audienceIndex: 2,
    fallbackText: 'Clear communication, annual plans, and reliable service that protects long-term property value.', // PDF
  },
];

export const industryHref = (slug: string) => `/industries/${slug}/`;

/** Monthly-plan message: CMS field first; this fallback restates the Fix List (item 27) and the PDF footer line. */
export const MONTHLY_PLAN_FALLBACK =
  'Property maintenance on a monthly plan for residential, commercial, and strata properties.';

export function buildNav(services: ReadonlyArray<{ title?: string | null; slug?: string | null } | null> | null | undefined): NavItem[] {
  const svc: NavChild[] = (services ?? [])
    .filter((s): s is { title: string; slug: string } => Boolean(s?.title && s?.slug))
    .map((s) => ({ label: s.title, href: `/services/${s.slug}/` }));
  return [
    { label: 'Services', href: '/services/', children: [{ label: 'All services', href: '/services/' }, ...svc] },
    {
      label: 'Industries',
      href: '/industries/',
      children: [{ label: 'All industries', href: '/industries/' }, ...INDUSTRIES.map((i) => ({ label: i.label, href: industryHref(i.slug) }))],
    },
    { label: 'Service Areas', href: '/service-areas/' },
    { label: 'About', href: '/about/' },
    { label: 'Testimonials', href: '/testimonials/' },
    { label: 'Contact', href: '/contact-us/' },
  ];
}

/** PDF wording reused across the new pages. */
export const PDF_COPY = {
  eyebrow: 'Maintenance only · Chilliwack & the Fraser Valley',
  quoteLabel: 'Request a Quote',
  servicesHeading: 'Maintenance services',
  servicesLead: "Every service explains what's included, how often we visit, and what you can expect.",
  industriesHeading: 'Who we serve',
  industriesLead: 'One maintenance company for three kinds of property, each with its own plan and point of contact.',
  aboutHeading: 'Maintenance is all we do.',
  aboutText:
    'Our crews, equipment, and schedules exist for one thing: keeping your property clean, trimmed, and presentable every week of the year. No side projects pull us off your route, so your visit day stays your visit day.',
  areasHeading: 'Where we work',
  areasLead:
    "Based in Chilliwack and serving properties across the eastern Fraser Valley. Not sure if you're in range? Ask — we'll tell you straight.",
  testimonialsHeading: 'What clients say',
  ctaHeading: 'Ready for reliable property maintenance?',
  ctaText: "Tell us about your property and we'll send a maintenance quote within one business day.",
} as const;

/**
 * Careers page content: Sanity (careersPage doc) wins field by field; an empty field falls back to the neutral copy
 * below. The copy states no facts (no pay, benefits or job titles); every default is listed in SANITY-EDITS.md.
 * "Why work with us" and the open-role cards stay hidden until Sanity has content for them.
 */
import { compact } from './content';

interface CmsRole {
  _key?: string | null;
  title?: string | null;
  type?: string | null;
  location?: string | null;
  summary?: string | null;
  applyEmail?: string | null;
  applyLink?: string | null;
}

interface Cms {
  heroEyebrow?: string | null;
  heroHeading?: string | null;
  heroText?: string | null;
  whyHeading?: string | null;
  whyText?: string | null;
  whyPoints?: ReadonlyArray<string | null> | null;
  roles?: ReadonlyArray<CmsRole | null> | null;
  emptyHeading?: string | null;
  emptyText?: string | null;
  ctaHeading?: string | null;
  ctaText?: string | null;
}

export const CAREERS_DEFAULTS = {
  eyebrow: 'Careers',
  heading: 'Careers at Bakken Landscape',
  text: 'Interested in working with us? See any open roles below, or send us your details.',
  whyHeading: 'Why work with us',
  emptyHeading: 'No open roles right now.',
  emptyText: "Send us your details and we'll be in touch.",
  ctaHeading: 'Interested in working with us?',
  ctaText: "Send us your details and we'll reply within one business day.",
  openRolesHeading: 'Open roles',
} as const;

const str = (v: string | null | undefined) => v?.trim() || null;

/** mailto: for an email address, the link as-is when it is http(s), otherwise the contact page. */
export function applyHref(role: Pick<CmsRole, 'applyEmail' | 'applyLink'>): string {
  const email = str(role.applyEmail);
  if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return `mailto:${email}`;
  const link = str(role.applyLink);
  if (link && /^https?:\/\//i.test(link)) return link;
  return '/contact-us/';
}

export function resolveCareers(cms: Cms | null | undefined) {
  const whyPoints = compact(cms?.whyPoints).map((p) => p.trim()).filter(Boolean);
  const whyText = str(cms?.whyText);
  const roles = compact(cms?.roles)
    .filter((r) => str(r.title))
    .map((r, i) => ({
      key: r._key ?? `role-${i}`,
      title: str(r.title) as string,
      type: str(r.type),
      location: str(r.location),
      summary: str(r.summary),
      href: applyHref(r),
      external: /^https?:\/\//i.test(applyHref(r)),
    }));
  return {
    eyebrow: str(cms?.heroEyebrow) ?? CAREERS_DEFAULTS.eyebrow,
    heading: str(cms?.heroHeading) ?? CAREERS_DEFAULTS.heading,
    text: str(cms?.heroText) ?? CAREERS_DEFAULTS.text,
    why: whyText || whyPoints.length ? { heading: str(cms?.whyHeading) ?? CAREERS_DEFAULTS.whyHeading, text: whyText, points: whyPoints } : null,
    roles,
    openRolesHeading: CAREERS_DEFAULTS.openRolesHeading,
    emptyHeading: str(cms?.emptyHeading) ?? CAREERS_DEFAULTS.emptyHeading,
    emptyText: str(cms?.emptyText) ?? CAREERS_DEFAULTS.emptyText,
    ctaHeading: str(cms?.ctaHeading) ?? CAREERS_DEFAULTS.ctaHeading,
    ctaText: str(cms?.ctaText) ?? CAREERS_DEFAULTS.ctaText,
  };
}

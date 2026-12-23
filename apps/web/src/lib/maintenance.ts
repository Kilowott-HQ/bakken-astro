/**
 * Homepage "Maintenance services" section: CMS content first (homePage.maintenance*), built-in PDF wording second.
 * Fallback cards link to a service page only when that service exists in the services data (matched by slug).
 */
import { compact } from './content';

export const MAINTENANCE_ICONS = ['lawn', 'sprout', 'refresh', 'shears', 'asterisk', 'snowflake'] as const;
export type MaintenanceIcon = (typeof MAINTENANCE_ICONS)[number];

export interface MaintenanceCard {
  title: string;
  text: string | null;
  icon: MaintenanceIcon;
  href: string | null;
}

interface CmsItem {
  title?: string | null;
  text?: string | null;
  icon?: string | null;
  href?: string | null;
}

interface Cms {
  eyebrow?: string | null;
  heading?: string | null;
  text?: string | null;
  items?: ReadonlyArray<CmsItem | null> | null;
}

type ServiceRef = { slug?: string | null } | null;

/** Slugs of the existing services the fallback cards point to (see the services data / nav). */
const WEEKLY = 'weekly-maintenance';
const CLEANUPS = 'seasonal-cleanups';
const SNOW = 'snow-ice-control';

export const MAINTENANCE_FALLBACK = {
  heading: 'Maintenance services',
  text: "Every service explains what's included, how often we visit, and what you can expect.",
  items: [
    { title: 'Lawn care', text: 'Weekly mowing, edging, and trimming through the growing season.', icon: 'lawn', service: WEEKLY },
    { title: 'Garden & bed maintenance', text: 'Weeding, shaping, mulch top-ups, and litter pickup every 2–4 weeks.', icon: 'sprout', service: WEEKLY },
    { title: 'Seasonal cleanups', text: 'Spring and fall resets, leaf removal, and drain clearing before the rains.', icon: 'refresh', service: CLEANUPS },
    { title: 'Pruning & hedge trimming', text: 'Hedges, shrubs, and small ornamentals kept healthy and in shape.', icon: 'shears', service: WEEKLY },
    { title: 'Fertilization & weed control', text: 'Seasonal feeding and moss management for thicker Fraser Valley lawns.', icon: 'asterisk', service: WEEKLY },
    { title: 'Snow & ice control', text: 'Plowing, walkway clearing, and de-icing for commercial and strata sites.', icon: 'snowflake', service: SNOW },
  ],
} as const;

const isIcon = (v: unknown): v is MaintenanceIcon => (MAINTENANCE_ICONS as readonly string[]).includes(v as string);

export function resolveMaintenance(cms: Cms | null | undefined, services: ReadonlyArray<ServiceRef> | null | undefined) {
  const slugs = new Set(compact(services).map((s) => s.slug).filter(Boolean));
  const cmsItems = compact(cms?.items).filter((i) => i.title);
  const cards: MaintenanceCard[] = cmsItems.length
    ? cmsItems.map((i) => ({
        title: i.title as string,
        text: i.text ?? null,
        icon: isIcon(i.icon) ? i.icon : 'asterisk',
        href: i.href && (i.href.startsWith('/') || /^https?:\/\//.test(i.href)) ? i.href : null,
      }))
    : MAINTENANCE_FALLBACK.items.map((i) => ({
        title: i.title,
        text: i.text,
        icon: i.icon,
        href: slugs.has(i.service) ? `/services/${i.service}/` : null,
      }));
  return {
    eyebrow: cms?.eyebrow || null,
    heading: cms?.heading || MAINTENANCE_FALLBACK.heading,
    text: cms?.text || MAINTENANCE_FALLBACK.text,
    cards,
  };
}

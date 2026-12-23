/**
 * Homepage "On site, every week" section. CMS only: with no usable items the section is not rendered (no empty frames).
 * Heading and intro fall back to the client's wording.
 */
import { compact } from './content';
import type { ImageWithAlt } from './types';

export const ON_SITE_FALLBACK = {
  heading: 'On site, every week',
  text: 'Mowing, trimming, and edging on a set schedule. This is what regular upkeep looks like.',
} as const;

interface CmsItem {
  _key?: string | null;
  image?: ImageWithAlt | null;
  title?: string | null;
  note?: string | null;
}

interface Cms {
  heading?: string | null;
  text?: string | null;
  items?: ReadonlyArray<CmsItem | null> | null;
}

export interface OnSiteItem {
  key: string;
  image: ImageWithAlt;
  title: string;
  note: string | null;
}

export function resolveOnSite(cms: Cms | null | undefined) {
  const items: OnSiteItem[] = compact(cms?.items)
    .filter((i) => i.title?.trim() && i.image?.asset)
    .map((i, n) => ({
      key: i._key ?? `os${n}`,
      image: i.image as ImageWithAlt,
      title: (i.title as string).trim(),
      note: i.note?.trim() || null,
    }));
  if (items.length === 0) return null;
  return {
    heading: cms?.heading?.trim() || ON_SITE_FALLBACK.heading,
    text: cms?.text?.trim() || ON_SITE_FALLBACK.text,
    items,
  };
}

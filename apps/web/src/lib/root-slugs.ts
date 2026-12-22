/** Root-level paths owned by routes; mirrors apps/studio/lib/validation.ts RESERVED_SLUGS. */
const RESERVED = ['services', 'industries', 'about', 'service-areas', 'testimonials', 'projects', 'contact-us', 'privacy', 'terms', 'api', 'category', 'our-work', 'feed', 'wp-admin', 'sitemap', 'robots', '404'];
/** Reserved slugs that are served by generic `page` documents. */
const PAGE_OWNED = ['privacy', 'terms'];

export interface RootSlug {
  _type: string;
  slug: string;
}

/** Throws `Root slug collision: <slug>` on a reserved slug or a slug used twice at the site root. */
export function assertNoRootCollisions(slugs: RootSlug[]): void {
  const seen = new Set<string>();
  for (const { _type, slug } of slugs) {
    const s = slug.trim().toLowerCase();
    const reserved = RESERVED.includes(s) && !(_type === 'page' && PAGE_OWNED.includes(s));
    if (reserved || seen.has(s)) throw new Error(`Root slug collision: ${slug}`);
    seen.add(s);
  }
}

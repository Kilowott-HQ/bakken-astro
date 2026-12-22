import type { ValidationContext } from 'sanity';

/** Root-level paths that a project/page slug must never take. */
export const RESERVED_SLUGS: readonly string[] = [
  'services',
  'industries',
  'about',
  'service-areas',
  'testimonials',
  'projects',
  'contact-us',
  'privacy',
  'terms',
  'api',
  'category',
  'our-work',
  'feed',
  'wp-admin',
  'sitemap',
  'robots',
  '404',
];

/** Reserved slugs that are legitimately served by generic `page` docs. */
export const PAGE_OWNED_SLUGS: readonly string[] = ['privacy', 'terms'];

/**
 * Pure check, no Sanity client needed. Case-insensitive.
 * With no docType (or 'project') every reserved slug is blocked; `page` docs
 * may use PAGE_OWNED_SLUGS.
 */
export function isReservedSlug(slug: string, docType?: 'project' | 'page'): boolean {
  const s = slug.trim().toLowerCase();
  if (docType === 'page' && PAGE_OWNED_SLUGS.includes(s)) return false;
  return RESERVED_SLUGS.includes(s);
}

/** Pure alt-text validation used by the imageWithAlt type. */
export function requireAltText(value: string | undefined): true | string {
  return value && value.trim().length > 0 ? true : 'Alt text is required for accessibility and SEO';
}

type SlugValue = { current?: string } | undefined;

/**
 * Root-level slugs for project and page docs share one namespace.
 * Rejects reserved slugs and slugs used by another project/page
 * (ignoring this document's own draft/published pair).
 */
export async function reservedSlugValidator(
  value: SlugValue,
  context: ValidationContext,
): Promise<true | string> {
  const slug = value?.current;
  if (!slug) return true; // required() handles emptiness
  const docType = context.document?._type === 'page' ? 'page' : 'project';
  if (isReservedSlug(slug, docType)) return `"${slug}" is reserved for a site route. Choose another slug.`;
  const id = context.document?._id;
  if (!id) return true;
  const published = id.replace(/^drafts\./, '');
  const client = context.getClient({ apiVersion: '2025-02-19' });
  const taken = await client.fetch<boolean>(
    `count(*[_type in ["project","page"] && slug.current == $slug && !(_id in [$draft, $published])]) > 0`,
    { slug, draft: `drafts.${published}`, published },
  );
  return taken ? `"${slug}" is already used by another project or page.` : true;
}

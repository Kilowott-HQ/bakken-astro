import type { ValidationContext } from 'sanity';

/** Root-level paths that a project/page slug must never take. */
export const RESERVED_SLUGS: readonly string[] = [
  'services',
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

/** Pure check, no Sanity client needed. Case-insensitive. */
export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.includes(slug.trim().toLowerCase());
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
  if (isReservedSlug(slug)) return `"${slug}" is reserved for a site route. Choose another slug.`;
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

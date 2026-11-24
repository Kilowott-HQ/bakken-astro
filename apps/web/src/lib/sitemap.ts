/** @astrojs/sitemap filter: keep indexable pages only. */
const EXCLUDED = ['/404/', '/410/', '/api/', '/_dev/'];

export function sitemapFilter(page: string): boolean {
  const { pathname } = new URL(page);
  return !EXCLUDED.some((p) => pathname.startsWith(p));
}

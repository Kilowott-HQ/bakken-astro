import { breadcrumbLd, localBusinessLd } from './jsonld';
import type { SiteSettings } from './types';

/** Standard structured data for a content page: the business plus a breadcrumb trail (Home first). */
export function pageJsonLd(
  settings: SiteSettings | null | undefined,
  trail: Array<{ name: string; path: string }>,
  extra: Array<object | null | undefined> = [],
): object[] {
  return [
    settings ? localBusinessLd(settings) : null,
    breadcrumbLd([{ name: 'Home', path: '/' }, ...trail]),
    ...extra,
  ].filter((x): x is NonNullable<typeof x> => Boolean(x));
}

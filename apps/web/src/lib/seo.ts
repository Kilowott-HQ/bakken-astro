import type { SETTINGS_QUERY_RESULT } from '../sanity.types';

export type Settings = NonNullable<SETTINGS_QUERY_RESULT>;

export interface SeoInput {
  metaTitle?: string | null;
  metaDescription?: string | null;
  canonicalOverride?: string | null;
  noindex?: boolean | null;
  ogImage?: { asset?: { url?: string | null } | null } | null;
}

export interface ResolvedSeo {
  title: string;
  description: string;
  canonical: string;
  ogImage: string | null;
  noindex: boolean;
}

const FALLBACK_NAME = 'Bakken Landscape';

/** Site origin without trailing slash, from PUBLIC_SITE_URL. */
export function siteUrl(): string {
  return (import.meta.env.PUBLIC_SITE_URL || 'https://www.bakkenlandscape.com').replace(/\/+$/, '');
}

export function resolveSeo(
  input: { seo?: SeoInput | null; title?: string; path: string },
  settings: Partial<Settings> | null,
): ResolvedSeo {
  const site = siteUrl();
  const name = settings?.businessName || FALLBACK_NAME;
  const def = settings?.defaultSeo;
  const seo = input.seo;

  let title: string;
  if (seo?.metaTitle) title = seo.metaTitle;
  else if (input.title) title = `${input.title} | ${name}`;
  else title = def?.metaTitle || name;

  let pathname = input.path.split(/[?#]/)[0] || '/';
  if (!pathname.startsWith('/')) pathname = '/' + pathname;
  if (!pathname.endsWith('/')) pathname += '/';

  return {
    title,
    description: seo?.metaDescription || def?.metaDescription || '',
    canonical: seo?.canonicalOverride || `${site}${pathname}`,
    ogImage: seo?.ogImage?.asset?.url || def?.ogImage?.asset?.url || null,
    noindex: Boolean(seo?.noindex),
  };
}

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

const AREA_SUFFIX = 'Landscape maintenance in Chilliwack and the Fraser Valley.';
const AREA_SUFFIX_SHORT = 'Chilliwack and Fraser Valley landscape maintenance.';
// Tried longest first when the description is still under 140 characters after the area suffix.
const QUOTE_PHRASES = ['Call or request a quote today.', 'Request a quote today.', 'Get a quote.'];

/** Page-derived meta description: the page's own lead text, padded/trimmed to 140-160 characters. */
export function fitDescription(text: string | null | undefined, title: string): string {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  let out = clean || `${title}.`;
  if (!/[.!?]$/.test(out)) out += '.';
  if (out.length < 140) {
    const long = `${out} ${AREA_SUFFIX}`;
    out = long.length <= 160 ? long : `${out} ${AREA_SUFFIX_SHORT}`;
    if (out.length < 140) {
      const phrase = QUOTE_PHRASES.find((p) => out.length + 1 + p.length <= 160);
      if (phrase) out = `${out} ${phrase}`;
    }
  }
  if (out.length > 160) {
    const cut = out.slice(0, 159);
    out = cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.-]+$/, '') + '…';
  }
  return out;
}

/** 1200x630 crop of a Sanity CDN image URL for og:image / twitter:image. */
function ogCrop(url: string | null | undefined): string | null {
  if (!url) return null;
  return `${url}${url.includes('?') ? '&' : '?'}w=1200&h=630&fit=crop&auto=format`;
}

/** A CMS description that is still seed text must never reach a page. */
const isPlaceholder = (text: string | null | undefined) => !text || /placeholder/i.test(text);

const FALLBACK_DESCRIPTION =
  'Property maintenance for residential, commercial, and strata properties in Chilliwack and the Fraser Valley.';

export function resolveSeo(
  input: {
    seo?: SeoInput | null;
    title?: string;
    path: string;
    /** Page lead text used to build the meta description when the CMS field is empty. */
    description?: string | null;
    /** Page hero image URL, used for og:image when the CMS has none. */
    image?: string | null;
  },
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
    description:
      (isPlaceholder(seo?.metaDescription) ? '' : (seo?.metaDescription as string)) ||
      (input.description ? fitDescription(input.description, input.title || name) : '') ||
      (isPlaceholder(def?.metaDescription) ? '' : (def?.metaDescription as string)) ||
      FALLBACK_DESCRIPTION,
    canonical: seo?.canonicalOverride || `${site}${pathname}`,
    ogImage: seo?.ogImage?.asset?.url || def?.ogImage?.asset?.url || ogCrop(input.image),
    noindex: Boolean(seo?.noindex),
  };
}

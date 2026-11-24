import { createImageUrlBuilder } from '@sanity/image-url';
import type { SanityImageSource } from '@sanity/image-url';

const builder = createImageUrlBuilder({
  projectId: import.meta.env.PUBLIC_SANITY_PROJECT_ID || 'unset',
  dataset: import.meta.env.PUBLIC_SANITY_DATASET || 'development',
});

export const DEFAULT_WIDTHS = [480, 768, 1024, 1440, 1920];

/** Image URL builder that always requests the best format (AVIF/WebP). */
export function urlFor(source: SanityImageSource) {
  return builder.image(source).auto('format');
}

export function buildSrcSet(source: SanityImageSource, widths: number[] = DEFAULT_WIDTHS): string {
  return widths.map((w) => `${urlFor(source).width(w).url()} ${w}w`).join(', ');
}

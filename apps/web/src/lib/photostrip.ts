/** Homepage photo strip (three captioned photos). CMS only: nothing renders unless an item has both image and caption. */
import { compact } from './content';
import type { ImageWithAlt } from './types';

interface CmsItem {
  _key?: string | null;
  image?: ImageWithAlt | null;
  caption?: string | null;
}

export interface PhotoStripItem {
  key: string;
  image: ImageWithAlt;
  caption: string;
}

export function resolvePhotoStrip(items: ReadonlyArray<CmsItem | null> | null | undefined): PhotoStripItem[] | null {
  const out = compact(items)
    .filter((i) => i.caption?.trim() && i.image?.asset)
    .map((i, n) => ({ key: i._key ?? `ps${n}`, image: i.image as ImageWithAlt, caption: (i.caption as string).trim() }));
  return out.length ? out : null;
}

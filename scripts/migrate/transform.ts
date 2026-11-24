/** Pure WP REST -> Sanity document transforms. No I/O, so they are deterministic and unit-testable. */

export interface WpCategory { id: number; slug: string; name: string }
export interface WpPost {
  id: number; slug: string; title: { rendered: string }; content: { rendered: string };
  categories: number[]; featured_media: number;
}
export interface WpService {
  id: number; slug: string; title: { rendered: string }; content: { rendered: string }; featured_media: number;
}
export interface WpMediaInfo { alt: string; title: string }
export interface TransformOpts {
  categories: WpCategory[];
  media?: Map<number, WpMediaInfo>;
  /** extra media (attached to the post, not featured) shown in the gallery */
  galleryIds?: number[];
}

export interface Ref { _type: 'reference'; _ref: string }
export interface ImageWithAlt { _type: 'imageWithAlt'; _key?: string; alt: string; asset: Ref }
export interface SanityCategoryDoc { _id: string; _type: 'projectCategory'; title: string; slug: { _type: 'slug'; current: string } }
export interface SanityProjectDoc {
  _id: string; _type: 'project'; title: string; slug: { _type: 'slug'; current: string };
  category?: Ref; heroImage?: ImageWithAlt; gallery?: ImageWithAlt[]; legacyBody: string;
}
export interface SanityServiceDoc {
  _id: string; _type: 'service'; title: string; slug: { _type: 'slug'; current: string }; hero?: ImageWithAlt;
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

const slug = (current: string) => ({ _type: 'slug' as const, current });
const ref = (id: string): Ref => ({ _type: 'reference', _ref: id });

function image(mediaId: number, title: string, mediaMap: Map<number, string>, media?: Map<number, WpMediaInfo>): ImageWithAlt | undefined {
  const assetId = mediaMap.get(mediaId);
  if (!assetId) return undefined;
  const m = media?.get(mediaId);
  // alt is required by the schema: media alt, then media title, then the owning document's title
  const alt = decodeEntities((m?.alt || m?.title || title).trim()) || title;
  return { _type: 'imageWithAlt', alt, asset: ref(assetId) };
}

export function wpCategoryToCategory(cat: WpCategory): SanityCategoryDoc | null {
  if (cat.slug === 'uncategorized') return null;
  return { _id: `category-${cat.slug}`, _type: 'projectCategory', title: decodeEntities(cat.name), slug: slug(cat.slug) };
}

export function wpPostToProject(post: WpPost, mediaMap: Map<number, string>, opts: TransformOpts): SanityProjectDoc {
  const title = decodeEntities(post.title.rendered);
  const doc: SanityProjectDoc = { _id: `project-${post.slug}`, _type: 'project', title, slug: slug(post.slug), legacyBody: post.content.rendered };
  const cat = post.categories.map((id) => opts.categories.find((c) => c.id === id)).find((c) => c && c.slug !== 'uncategorized');
  if (cat) doc.category = ref(`category-${cat.slug}`);
  const hero = image(post.featured_media, title, mediaMap, opts.media);
  if (hero) doc.heroImage = hero;
  const gallery: ImageWithAlt[] = [];
  for (const id of opts.galleryIds ?? []) {
    const img = image(id, title, mediaMap, opts.media);
    if (img) gallery.push({ ...img, _key: `wp${id}` });
  }
  if (gallery.length) doc.gallery = gallery;
  return doc;
}

export function wpServiceToService(svc: WpService, mediaMap: Map<number, string>, media?: Map<number, WpMediaInfo>): SanityServiceDoc {
  const title = decodeEntities(svc.title.rendered);
  const doc: SanityServiceDoc = { _id: `service-${svc.slug}`, _type: 'service', title, slug: slug(svc.slug) };
  const hero = image(svc.featured_media, title, mediaMap, media);
  if (hero) doc.hero = hero;
  return doc;
}

/**
 * Idempotent WordPress skeleton import.
 * Usage: npm run migrate:import -- --dataset development [--dry-run]
 * Writes title/slug/category/images/legacyBody (project) and title/slug/hero (service, category) with
 * createIfNotExists + setIfMissing, so it never clobbers editor or seed-figma data. legacyBody is the only
 * field that is always refreshed. Run this BEFORE seed-figma.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { makeClient, mediaCachePath, parseArgs } from './lib.ts';
import { wpCategoryToCategory, wpPostToProject, wpServiceToService, type WpCategory, type WpMediaInfo, type WpPost, type WpService } from './transform.ts';

const WP = 'https://bakken-29225.roald-dfw.servebolt.cloud';
const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const { dataset, dryRun } = parseArgs(process.argv.slice(2));
// assets live per dataset, so the wpMediaId -> asset id cache is per dataset too
const CACHE = here(mediaCachePath(dataset));

const json = async <T>(url: string): Promise<T> => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} -> ${r.status}`);
  return r.json() as Promise<T>;
};
const api = <T>(path: string) => json<T>(`${WP}/wp-json/wp/v2/${path}${path.includes('?') ? '&' : '?'}per_page=100`);

interface WpMedia { id: number; source_url: string; alt_text: string; title: { rendered: string }; post: number | null; mime_type: string }
interface WpPage { id: number; slug: string; link: string }

const [posts, services, categories, media, pages] = await Promise.all([
  api<WpPost[]>('posts'), api<WpService[]>('service'), api<WpCategory[]>('categories'), api<WpMedia[]>('media'), api<WpPage[]>('pages?_fields=id,slug,link'),
]);

const mediaInfo = new Map<number, WpMediaInfo>(media.map((m) => [m.id, { alt: m.alt_text ?? '', title: m.title.rendered }]));
const mediaById = new Map(media.map((m) => [m.id, m]));
const galleryFor = (p: WpPost) =>
  media.filter((m) => m.post === p.id && m.id !== p.featured_media && m.mime_type.startsWith('image/') && !m.mime_type.includes('svg')).map((m) => m.id).sort((a, b) => a - b);

const needed = new Set<number>();
for (const p of posts) { if (p.featured_media) needed.add(p.featured_media); galleryFor(p).forEach((id) => needed.add(id)); }
for (const s of services) if (s.featured_media) needed.add(s.featured_media);

// wpMediaId -> Sanity asset id, cached so each file is downloaded and uploaded once
const cache: Record<string, string> = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {};
const toUpload = [...needed].filter((id) => !cache[id] && mediaById.has(id));

const client = dryRun ? null : makeClient(dataset);
if (client) {
  for (const id of toUpload) {
    const m = mediaById.get(id)!;
    const res = await fetch(m.source_url);
    if (!res.ok) throw new Error(`download ${m.source_url} -> ${res.status}`);
    const asset = await client.assets.upload('image', Buffer.from(await res.arrayBuffer()), { filename: m.source_url.split('/').pop() });
    cache[id] = asset._id;
    mkdirSync(here('.cache'), { recursive: true });
    writeFileSync(CACHE, JSON.stringify(cache, null, 2)); // persist after each so a crash resumes
  }
}
const mediaMap = new Map<number, string>(Object.entries(cache).map(([k, v]) => [Number(k), v]));

const catDocs = categories.map(wpCategoryToCategory).filter((d) => d !== null);
const svcDocs = services.map((s) => wpServiceToService(s, mediaMap, mediaInfo));
const projDocs = posts.map((p) => wpPostToProject(p, mediaMap, { categories, media: mediaInfo, galleryIds: galleryFor(p) }));
const all = [...catDocs, ...svcDocs, ...projDocs];

if (client) {
  const tx = client.transaction();
  for (const doc of all) {
    const { _id, _type, ...rest } = doc as unknown as { _id: string; _type: string } & Record<string, unknown>;
    const { legacyBody, ...soft } = rest;
    tx.createIfNotExists({ _id, _type });
    tx.patch(_id, (p) => (legacyBody !== undefined ? p.setIfMissing(soft).set({ legacyBody }) : p.setIfMissing(soft)));
  }
  await tx.commit();
}

// legacy URL inventory (WP sitemaps + /?p=ID shortlinks) and id -> path map used by vercel.json redirects
const sitemapUrls: string[] = [];
for (const s of ['posts-post-1', 'posts-page-1', 'posts-service-1', 'taxonomies-category-1']) {
  const res = await fetch(`${WP}/wp-sitemap-${s}.xml`);
  if (!res.ok) throw new Error(`sitemap ${s} -> ${res.status}; aborting before overwriting legacy-urls.json`);
  const xml = await res.text();
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) sitemapUrls.push(m[1]);
}
const idMap = [
  ...posts.map((p) => ({ id: p.id, type: 'post', slug: p.slug, path: `/${p.slug}/` })),
  ...services.map((s) => ({ id: s.id, type: 'service', slug: s.slug, path: `/services/${s.slug}/` })),
  ...pages.filter((p) => p.slug !== 'home').map((p) => ({ id: p.id, type: 'page', slug: p.slug, path: `/${p.slug}/` })),
].sort((a, b) => a.id - b.id);
const legacy = [...sitemapUrls, ...idMap.map((e) => `${WP}/?p=${e.id}`)];
if (!dryRun) {
  writeFileSync(here('seed-data/legacy-urls.json'), JSON.stringify(legacy, null, 2) + '\n');
  writeFileSync(here('seed-data/wp-id-redirects.json'), JSON.stringify(idMap, null, 2) + '\n');
}

console.log(`${dryRun ? '[dry-run] ' : ''}dataset=${dataset}`);
console.log(`${svcDocs.length} services, ${projDocs.length} projects, ${catDocs.length} categories`);
console.log(`images: ${needed.size} needed, ${dryRun ? toUpload.length + ' would be uploaded' : toUpload.length + ' uploaded'}, ${needed.size - toUpload.length} cached`);
console.log(`legacy urls: ${legacy.length}, id redirects: ${idMap.length}`);
console.log(`${dryRun ? 'would write' : 'wrote'} ${all.length} documents`);

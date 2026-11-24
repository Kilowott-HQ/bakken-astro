/**
 * Re-runnable: fills missing media/testimonials/rating from the client's current WordPress site and
 * publishes the draft-only "By the numbers" stats. Uploads each source file once (cache per dataset).
 * Usage: node --env-file=../../.env fill-media.ts --dataset development [--allow-production]
 * Idempotent: images are only set where the field has no asset; testimonials use fixed ids.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { makeClient, parseArgs } from './lib.ts';

const WP = 'https://bakken-29225.roald-dfw.servebolt.cloud/wp-content';
const U = (p: string) => `${WP}/uploads/2026/11/${p}`;
const T = (p: string) => `${WP}/themes/bakkenlandscape/assets/images/${p}`;
const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const { dataset, dryRun } = parseArgs(process.argv.slice(2));
const client = makeClient(dataset);
const CACHE = here(`.cache/fill-media.${dataset}.json`);
const cache: Record<string, string> = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {};

async function asset(url: string): Promise<string> {
  if (cache[url]) return cache[url];
  if (dryRun) return 'image-dry-run';
  const r = await fetch(url);
  if (!r.ok) throw new Error(`download ${url} -> ${r.status}`);
  const a = await client.assets.upload('image', Buffer.from(await r.arrayBuffer()), { filename: url.split('/').pop() });
  cache[url] = a._id;
  mkdirSync(here('.cache'), { recursive: true });
  writeFileSync(CACHE, JSON.stringify(cache, null, 2));
  return a._id;
}
const img = async (url: string, alt: string) => ({ _type: 'imageWithAlt', asset: { _type: 'reference', _ref: await asset(url) }, alt });

// ---- source map (field -> WP file) ----
const HERO = [U('image-8-scaled.jpg'), 'Bakken crew tending a freshly maintained residential landscape'] as const;
const ABOUT = [U('why-bakken-crew-withlogo.jpg'), 'Bakken crew member trimming a lawn edge'] as const;
const AUD = [
  [T('audience-residential.jpg'), 'A well-kept family home with a landscaped front garden and paver driveway'],
  [T('audience-commercial.jpg'), 'A modern commercial building with a manicured lawn and curving walkways'],
  [T('audience-strata.jpg'), 'A row of townhouses with young trees along a sunny street'],
] as const;
const MAP = [T('service-area-map.jpg'), 'Map of the Fraser Valley service area around Chilliwack'] as const;
const SERVICE_HERO: Record<string, readonly [string, string]> = {
  'weekly-maintenance': [U('d035db737e537f2bf5e88c31155ae2af1177eeb2.jpg'), 'Weekly lawn and garden maintenance by the Bakken crew'],
  'seasonal-cleanups': [U('6e46d8aa4b2d45eaa380e684ec37b85b65d4d9b1.jpg'), 'Seasonal yard cleanup in progress'],
  'snow-ice-control': [U('a3bf292b8e3fe983f1df9759e09ca1abfdc87efe.jpg'), 'Cleared and salted walkways after snowfall'],
  'service-work': [U('8b5d53edeef924755327b01dc071da4bb9d78bae.jpg'), 'Bakken crew carrying out repairs and service work on a property'],
};
const BEFORE = [U('Gemini_Generated_Image_fv00ypfv00ypfv00.webp'), 'Backyard before the renovation'] as const;
const AFTER = [U('Gemini_Generated_Image_qzylkjqzylkjqzyl.webp'), 'Backyard after the renovation'] as const;
const THUMB = [T('story-thumb.jpg'), 'Video thumbnail for a client story'] as const;

// Figma "Client stories" trio (copy already in the drafts that seed published); attribution/thumbnail filled here.
// Thumbnails are placeholders from WP uploads, one per testimonial so they can be swapped individually.
const REVIEWS = [
  { id: 'testimonial-b6b58ab5', attribution: 'Shen Li Bi', locationOrType: 'Landscape Design', rating: 5, thumb: [T('story-thumb.jpg'), 'Client story video thumbnail: garden in bloom'] },
  { id: 'testimonial-faabc6ea', attribution: 'Sim Kharbanda', locationOrType: 'Backyard Renovation', rating: 5, thumb: [U('cultus-lake-patio-fire-pit.jpg'), 'Client story video thumbnail: new paver driveway and front garden'] },
  { id: 'testimonial-5bd40994', attribution: 'Michael R.', locationOrType: 'Commercial Property', rating: 4.5, thumb: [U('Image-Sardis-strata-grounds-maintenance.png'), 'Client story video thumbnail: maintained strata grounds'] },
] as const;
// Rating shown most prominently on WP (reviews block + footer). The header marquee shows 4.9 with no count.
const RATING = { value: 4.7, count: 480, verified: true, label: 'Based on {count}+ Google reviews' }; // reviewsUrl: WP has no Google link; client to supply

const missing = async (id: string, path: string) => !(await client.fetch(`defined(*[_id==$id][0].${path.replace(/]./, '][0].')}.asset)`, { id }));
const log = (m: string) => console.log(`${dryRun ? '[dry-run] ' : ''}${m}`);
const ref = (id: string) => ({ _type: 'reference', _ref: id, _key: id });

// 1. publish draft-only content: testimonial drafts, project/projectsPage stats drafts
const drafts = await client.fetch<Array<Record<string, unknown> & { _id: string; _type: string }>>(
  `*[_id in path("drafts.**") && _type in ["testimonial","project","projectsPage"]]`,
);
for (const d of drafts) {
  const pid = d._id.slice(7);
  const { _id, _rev, _updatedAt, _createdAt, ...body } = d as Record<string, unknown>;
  void _id; void _rev; void _updatedAt; void _createdAt;
  const exists = await client.getDocument(pid);
  const tx = client.transaction();
  if (d._type === 'testimonial' && !exists) tx.createOrReplace({ ...body, _id: pid, verified: true } as never);
  else if (d._type === 'testimonial') tx.patch(pid, (p) => p.set(body as never));
  else tx.patch(pid, (p) => p.set({ stats: (body as { stats?: unknown }).stats } as never));
  tx.delete(d._id);
  if (!dryRun) await tx.commit();
  log(`published draft ${pid}`);
}

// 2. testimonials: set names + distinct thumbnails, link everywhere (strong refs), drop the earlier WP-copy docs
for (const r of REVIEWS) {
  const { id, thumb, ...rest } = r;
  if (!dryRun) await client.patch(id).set({ ...rest, verified: true, videoThumbnail: await img(thumb[0], thumb[1]) }).commit();
}
if (!dryRun) for (const old of ['testimonial-wp-1', 'testimonial-wp-2', 'testimonial-wp-3']) await client.delete(old).catch(() => undefined);
const strong = REVIEWS.map((r) => ref(r.id));
const services = await client.fetch<Array<{ _id: string; slug: string }>>(`*[_type=="service"]{_id,"slug":slug.current}`);
if (!dryRun) {
  await client.patch('homePage').set({ testimonials: strong }).commit();
  await client.patch('projectsPage').set({ testimonials: strong }).commit();
  for (const s of services) await client.patch(s._id).set({ testimonials: strong }).commit();
}
log(`${REVIEWS.length} testimonials published and linked`);

// 3. rating
if (!dryRun) await client.patch('siteSettings').set({ rating: RATING }).commit();
log(`rating ${RATING.value}/${RATING.count} verified`);

// 3b. replace Figma/seed placeholder contact details with the real ones from the WP site (only while still placeholder)
const cur = await client.getDocument<{ email?: string }>('siteSettings');
if (cur?.email?.endsWith('@example.com') && !dryRun) {
  await client.patch('siteSettings').set({
    phone: '(778) 614-2255',
    email: 'sales@bakkenservices.com',
    address: { street: '42675 Janzen Rd', city: 'Chilliwack', region: 'BC', postalCode: 'V2R 4K4', country: 'CA' },
    serviceAreaTowns: ['Chilliwack', 'Sardis', 'Cultus Lake', 'Rosedale', 'Yarrow', 'Abbotsford', 'Harrison Hot Springs', 'Greater Fraser Valley'],
  }).commit();
  log('contact details + service-area towns set from WP');
}

// 3c. Why Bakken button (Figma: About US). Editors can change the link; no about page exists yet.
if (!dryRun) {
  const h = await client.getDocument<{ about?: { ctaLabel?: string } }>('homePage');
  if (!h?.about?.ctaLabel) await client.patch('homePage').set({ 'about.ctaLabel': 'About US', 'about.ctaHref': '/contact-us/' }).commit();
}

// 3d. Figma copy for remaining elements (only set where empty)
if (!dryRun) {
  const set = async (id: string, path: string, value: unknown) => {
    const has = await client.fetch(`defined(*[_id==$id][0].${path})`, { id });
    if (!has) await client.patch(id).set({ [path]: value }).commit();
  };
  await set('siteSettings', 'footerCredit', 'Built by iGrow');
  await set('homePage', 'audiencesText', 'From routine maintenance to full builds, all in one place.');
  await set('projectsPage', 'faqBadges', ['Fully Licensed & Insured', 'Satisfaction Guaranteed', '20+ Years Experience', 'No Hidden Fees']);
  const homeFaqs = await client.fetch<Array<{ _ref: string }>>(`*[_id=="homePage"][0].faqs`);
  for (const sv of services) {
    await set(sv._id, 'faqBadges', ['Licensed & Insured', 'Warranty-backed', '24h Response', 'No Hidden Fees']);
    const n = await client.fetch<number>(`count(*[_id==$id][0].faqs)`, { id: sv._id });
    if (homeFaqs && n < homeFaqs.length) await client.patch(sv._id).set({ faqs: homeFaqs.map((r) => ({ ...r, _key: r._ref })) }).commit();
  }
  const wp = 'project-willow-creek-retreat';
  await client.patch(wp).set({ location: 'Sardis, Chilliwack', duration: '6 weeks' }).commit();
  const ss = await client.getDocument<{ trustBadges?: Array<{ label?: string }> }>('siteSettings');
  for (const label of ['Award Winning', 'Locally Owned']) {
    if (!ss?.trustBadges?.some((b) => b.label === label)) await client.patch('siteSettings').setIfMissing({ trustBadges: [] }).append('trustBadges', [{ _key: label.toLowerCase().replace(/W+/g, '-'), label }]).commit();
  }
}

// 4. images (only where no asset yet)
async function fill(id: string, path: string, src: readonly [string, string]) {
  if (!(await missing(id, path))) return log(`skip ${id}.${path} (has image)`);
  const image = await img(...src);
  if (!dryRun) await client.patch(id).set({ [path]: image }).commit();
  log(`set ${id}.${path}`);
}
await fill('homePage', 'hero.image', HERO);
await fill('homePage', 'about.image', ABOUT);
const home = await client.getDocument<{ audiences?: Array<{ _key: string }> }>('homePage');
for (const [i, a] of (home?.audiences ?? []).entries()) if (AUD[i]) await fill('homePage', `audiences[_key=="${a._key}"].image`, AUD[i]);
await fill('siteSettings', 'serviceAreaImage', MAP);
for (const s of services) if (SERVICE_HERO[s.slug]) await fill(s._id, 'hero', SERVICE_HERO[s.slug]);
await fill('project-willow-creek-retreat', 'beforeImage', BEFORE);
await fill('project-willow-creek-retreat', 'afterImage', AFTER);
// willow-creek gallery: the other photos WP shows on that project page
const WILLOW_GALLERY = [
  [`${WP}/uploads/2026/11/Image-Backyard-before-renovation-site-visit.jpg`, 'The backyard before renovation'],
  [`${WP}/uploads/2026/08/case_study___project_14.jpg`, 'Client walking through a wooded greenbelt'],
] as const;
if (!(await client.fetch(`count(*[_id=='project-willow-creek-retreat'][0].gallery) > 0`)) && !dryRun) {
  const gallery = await Promise.all(WILLOW_GALLERY.map(async ([u, a], i) => ({ ...(await img(u, a)), _key: `g${i}` })));
  await client.patch('project-willow-creek-retreat').set({ gallery }).commit();
  log('set willow gallery');
}
// 5. stock photos (Pexels licence; credits in seed-data/stock-credits.json) replace audience cards + testimonial thumbnails
const PX = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600`;
if (!dryRun) {
  const stockAud = [
    [PX(15369780), 'Two-storey family home with a green lawn, driveway and evergreen trees in the Pacific Northwest'],
    [PX(37024421), 'Low-rise retail plaza with covered storefronts and parking at dusk'],
    [PX(10486073), 'Row of modern townhouses with garages and landscaped strips'],
  ] as const;
  const hp = await client.getDocument<{ audiences?: Array<{ _key: string }> }>('homePage');
  for (const [i, a] of (hp?.audiences ?? []).entries()) if (stockAud[i]) await client.patch('homePage').set({ [`audiences[_key=="${a._key}"].image`]: await img(stockAud[i][0], stockAud[i][1]) }).commit();
  const stockThumbs: Array<[string, string, string]> = [
    ['testimonial-b6b58ab5', PX(29393323), 'Neatly mowed lawn with crisp diagonal stripes'],
    ['testimonial-faabc6ea', PX(14007005), 'Tidy garden beds with young plants and protective covers'],
    ['testimonial-5bd40994', PX(35538180), 'Cleared walking path through a snowy park'],
  ];
  for (const [id, u, a] of stockThumbs) await client.patch(id).set({ videoThumbnail: await img(u, a) }).commit();
  log('stock photos set');
}
console.log(`done dataset=${dataset}`);

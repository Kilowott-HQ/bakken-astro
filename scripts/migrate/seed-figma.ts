/**
 * Idempotent Figma copy seed. Reuses the web app's GROQ-shaped fixtures (already the Figma copy) and converts
 * them back into Sanity documents. Usage: npm run migrate:seed -- --dataset development [--dry-run]
 * Run AFTER import-wp. Everything uses createIfNotExists + setIfMissing, so it never overwrites imported or edited data.
 *
 * Not-live policy:
 *  - testimonials are written only as `drafts.testimonial-*`; references to them are weak (_strengthenOnPublish),
 *    exactly as Studio writes references to unpublished docs. They go live when an editor publishes them.
 *  - siteSettings.rating is published with verified:false (the site must not show an unverified rating).
 *  - project / projectsPage `stats` are omitted from the published doc and only present on a `drafts.` copy
 *    of that doc, so editors review and publish them. Everything else is published.
 *  - Dev-placeholder images (asset: null in the fixtures) are omitted; WP images come from import-wp.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { makeClient, parseArgs } from './lib.ts';

const { dataset, dryRun } = parseArgs(process.argv.slice(2));
const fx = (name: string): any =>
  JSON.parse(readFileSync(fileURLToPath(new URL(`../../apps/web/tests/fixtures/${name}_QUERY.json`, import.meta.url)), 'utf8'));

type Doc = { _id: string; _type: string; [k: string]: unknown };
const testimonials = new Map<string, Doc>();
const faqs = new Map<string, Doc>();
const categories = new Map<string, Doc>();
const projectStubs = new Map<string, Doc>();

const REF_KEYS: Record<string, string> = {
  testimonial: 'testimonial', testimonials: 'testimonial', faqs: 'faq', services: 'service',
  relatedProjects: 'project', ourWorkProject: 'project', featuredProject: 'project', category: 'projectCategory',
};
// fixture _ids (t1, f1...) repeat with different content across pages, so ids are derived from the content
const h = (s: string) => createHash('sha1').update(s).digest('hex').slice(0, 8);
const pick = (o: any, keys: string[]) => Object.fromEntries(keys.filter((k) => o[k] != null).map((k) => [k, o[k]]));

function register(map: Map<string, Doc>, id: string, d: Doc, what: string) {
  const prev = map.get(id);
  if (prev && JSON.stringify(prev) !== JSON.stringify(d)) throw new Error(`${what} id ${id} used with different content`);
  map.set(id, d);
}

function toRef(o: any, type: string): Record<string, unknown> {
  if (type === 'testimonial') {
    const id = `testimonial-${h(o.quote + o.attribution)}`;
    register(testimonials, id, { _id: `drafts.${id}`, _type: 'testimonial', ...clean(pick(o, ['quote', 'locationOrType', 'rating', 'verified']) /* attribution left blank for editors */) }, 'testimonial');
    return { _type: 'reference', _ref: id, _weak: true, _strengthenOnPublish: { type: 'testimonial' } };
  }
  if (type === 'faq') {
    const id = `faq-${h(o.question)}`;
    register(faqs, id, { _id: id, _type: 'faq', ...clean(pick(o, ['question', 'answer', 'tags'])) }, 'faq');
    return { _type: 'reference', _ref: id };
  }
  if (type === 'projectCategory') {
    const id = `category-${o.slug}`;
    categories.set(id, { _id: id, _type: type, title: o.title, slug: { _type: 'slug', current: o.slug } });
    return { _type: 'reference', _ref: id };
  }
  if (type === 'project') {
    const id = `project-${o.slug}`;
    projectStubs.set(id, { _id: id, _type: 'project', title: o.title, slug: { _type: 'slug', current: o.slug } });
    if (o.category) toRef(o.category, 'projectCategory'); // registers the category doc
    return { _type: 'reference', _ref: id };
  }
  return { _type: 'reference', _ref: `service-${o.slug}` };
}

/** Strip nulls/empties and dev-placeholder images; convert expanded query results back to references; add array keys. */
function clean(v: any, key?: string): any {
  if (v === null || v === undefined) return undefined;
  const refType = key ? REF_KEYS[key] : undefined;
  if (Array.isArray(v)) {
    const out = v
      .map((x, i) => {
        if (refType && x && typeof x === 'object' && x._id) {
          const r = toRef(x, refType);
          return { ...r, _key: r._ref as string };
        }
        const c = clean(x);
        if (c && typeof c === 'object' && !Array.isArray(c) && !c._key) c._key = `k${i}`;
        return c;
      })
      .filter((x) => x !== undefined);
    return out.length ? out : undefined;
  }
  if (typeof v === 'object') {
    if ('asset' in v && v.asset === null) return undefined; // placeholder image
    if (refType && v._id) return toRef(v, refType);
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) {
      const c = clean(x, k);
      if (c !== undefined) out[k] = c;
    }
    return Object.keys(out).length ? out : undefined;
  }
  return v;
}

const doc = (_id: string, _type: string, src: Record<string, unknown>): Doc => ({ _id, _type, ...clean(src) });
const published: Doc[] = [];
const statsDrafts: { id: string; stats: unknown }[] = [];

// siteSettings: rating published but unverified
const settings = fx('SETTINGS');
published.push(doc('siteSettings', 'siteSettings', { ...settings, rating: { ...settings.rating, verified: false } }));
// the home fixture's before/after project (backyard-retreat) is a dev placeholder; point it at the real WP project
const home = fx('HOME');
home.ourWorkProject = { ...home.ourWorkProject, slug: 'willow-creek-retreat', title: 'Willow Creek Retreat' };
published.push(doc('homePage', 'homePage', home));
published.push(doc('contactPage', 'contactPage', fx('CONTACT_PAGE')));

const { stats: ppStats, ...ppRest } = fx('PROJECTS_PAGE');
published.push(doc('projectsPage', 'projectsPage', ppRest));
statsDrafts.push({ id: 'projectsPage', stats: clean(ppStats, 'stats') });

for (const [slug, p] of Object.entries<any>(fx('PROJECT_BY_SLUG'))) {
  const { _id, stats, client: _client, ...rest } = p; // client name left blank for editors
  published.push(doc(`project-${slug}`, 'project', rest));
  statsDrafts.push({ id: `project-${slug}`, stats: clean(stats, 'stats') });
}
for (const [slug, s] of Object.entries<any>(fx('SERVICE_BY_SLUG'))) {
  const { _id, heroAlt, ...rest } = s;
  published.push(doc(`service-${slug}`, 'service', rest));
}
for (const [slug, p] of Object.entries<any>(fx('PAGE_BY_SLUG'))) {
  const { _id, ...rest } = p;
  // Pages are not imported from WP, so the seed must set their slug itself.
  published.push(doc(`page-${slug}`, 'page', { ...rest, slug: { _type: 'slug', current: slug } }));
}

// docs discovered while converting references (deduped by id; existing ids are never overwritten)
const supporting: Doc[] = [...categories.values(), ...faqs.values()];
const have = new Set(published.map((d) => d._id));
for (const [id, stub] of projectStubs) if (!have.has(id)) supporting.push(stub);
const drafts: Doc[] = [...testimonials.values()];
const writes = [...supporting, ...published, ...drafts];

const client = dryRun ? null : makeClient(dataset);
let statsDraftCount = statsDrafts.filter((s) => s.stats).length;
if (client) {
  const tx = client.transaction();
  for (const d of writes) {
    const { _id, _type, ...rest } = d;
    tx.createIfNotExists({ _id, _type });
    tx.patch(_id, (p) => p.setIfMissing(rest));
  }
  await tx.commit();
  // draft copies carrying the stats: copy the (merged) published doc and add stats; createIfNotExists keeps re-runs safe
  for (const { id, stats } of statsDrafts) {
    if (!stats) continue;
    const pub: any = await client.getDocument(id);
    if (!pub) throw new Error(`published ${id} missing`);
    // never resurrect stats an editor already published or has a draft for
    if (pub.stats?.length || (await client.getDocument(`drafts.${id}`))) { statsDraftCount--; continue; }
    await client.createIfNotExists({ ...pub, _id: `drafts.${id}`, stats } as any);
  }
}

if (client && process.argv.includes('--clear-placeholder-names')) {
  // one-off: unset the invented names seeded by earlier runs (setIfMissing cannot remove them)
  const ids: string[] = await client.fetch(`*[_type in ["testimonial","project"]]._id`);
  const tx = client.transaction();
  for (const id of ids) tx.patch(id, (p) => p.unset(id.includes('testimonial-') ? ['attribution'] : ['client']));
  await tx.commit();
  console.log(`cleared placeholder names on ${ids.length} docs`);
}

const by = (t: string) => writes.filter((d) => d._type === t).length;
console.log(`${dryRun ? '[dry-run] ' : ''}dataset=${dataset}`);
console.log(
  `published: ${supporting.length + published.length} (categories ${categories.size}, faqs ${faqs.size}, services ${by('service')}, projects ${by('project')}, pages ${by('page')}, singletons ${by('siteSettings') + by('homePage') + by('projectsPage') + by('contactPage')})`,
);
console.log(`drafts: ${drafts.length} testimonials + ${statsDraftCount} stats drafts`);

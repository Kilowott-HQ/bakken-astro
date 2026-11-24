/**
 * Post-deploy check: requests every legacy URL and prints any that don't return 200, 301 or 410.
 * Usage: node --experimental-strip-types apps/web/scripts/check-redirects.ts <baseUrl> [legacy-urls.json]
 * The JSON is an array of paths/URLs (or objects with a `url`/`path`); default is
 * scripts/migrate/seed-data/legacy-urls.json from the repo root (produced by the migration task).
 */
import { readFileSync } from 'node:fs';

const [base, file = 'scripts/migrate/seed-data/legacy-urls.json'] = process.argv.slice(2);
if (!base) {
  console.error('Usage: check-redirects.ts <baseUrl> [legacy-urls.json]');
  process.exit(2);
}
const OK = new Set([200, 301, 410]);
const entries: unknown[] = JSON.parse(readFileSync(file, 'utf8'));
const paths = entries.map((e) => {
  const v = typeof e === 'string' ? e : ((e as { url?: string; path?: string }).url ?? (e as { path?: string }).path ?? '');
  return v.startsWith('http') ? new URL(v).pathname + new URL(v).search : v;
});

let bad = 0;
for (const p of paths) {
  const res = await fetch(new URL(p, base), { redirect: 'manual' }).catch(() => null);
  if (!res || !OK.has(res.status)) {
    bad++;
    console.log(`${res?.status ?? 'ERR'}  ${p}`);
  }
}
console.log(`${paths.length} checked, ${bad} unexpected`);
process.exit(bad ? 1 : 0);

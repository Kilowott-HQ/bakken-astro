import { createClient } from '@sanity/client';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { QUERY_NAMES } from './queries';

const env = (key: string): string | undefined =>
  (import.meta.env?.[key] as string | undefined) ?? process.env[key];

let client: ReturnType<typeof createClient> | undefined;
function getClient() {
  client ??= createClient({
    projectId: env('PUBLIC_SANITY_PROJECT_ID'),
    dataset: env('PUBLIC_SANITY_DATASET') || 'development',
    apiVersion: '2025-02-19',
    useCdn: false,
    perspective: 'published',
    token: env('SANITY_API_READ_TOKEN') || undefined,
  });
  return client;
}

// Primary: module-relative (src/lib -> ../../tests/fixtures). Secondary: cwd-relative, which exists
// only because bundled prerender output relocates this module (.vercel/output/...), so the
// module-relative path no longer points at the app's fixtures.
export const defaultFixtureCandidates = (): string[] => [
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../tests/fixtures'),
  path.resolve(process.cwd(), 'tests/fixtures'),
];

export function resolveFixturesDir(candidates: string[] = defaultFixtureCandidates()): string {
  const found = candidates.find((d) => fs.existsSync(d));
  if (!found) throw new Error('Fixture mode: no fixtures directory found; tried: ' + candidates.join(', '));
  return found;
}

function fixtureFetch<T>(query: string, params?: Record<string, unknown>): T {
  const name = QUERY_NAMES.get(query);
  if (!name) throw new Error('Fixture mode: query is not registered in QUERY_NAMES: ' + query.slice(0, 80));
  const dir = env('FIXTURES_DIR') || resolveFixturesDir();
  const file = path.join(dir, `${name}.json`);
  if (!fs.existsSync(file)) {
    throw new Error(`Fixture mode: missing fixture file ${name}.json in ${dir} (needed for ${name})`);
  }
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (params && 'slug' in params) return (data?.[String(params.slug)] ?? null) as T;
  return data as T;
}

export async function sanityFetch<T = unknown>(query: string, params?: Record<string, unknown>): Promise<T> {
  if (env('USE_FIXTURES') === '1') {
    if (env('VERCEL_ENV') || env('VERCEL')) throw new Error('USE_FIXTURES must not be set on Vercel deployments');
    return fixtureFetch<T>(query, params);
  }
  return getClient().fetch<T>(query, params ?? {});
}

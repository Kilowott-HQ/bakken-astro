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

// Source layout: src/lib -> ../../tests/fixtures. When bundled (Astro SSR output) the module
// moves, so fall back to the app root (cwd of the build) if the relative path doesn't exist.
const MODULE_FIXTURES_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../tests/fixtures');
const defaultFixturesDir = () =>
  fs.existsSync(MODULE_FIXTURES_DIR) ? MODULE_FIXTURES_DIR : path.resolve(process.cwd(), 'tests/fixtures');

function fixtureFetch<T>(query: string, params?: Record<string, unknown>): T {
  const name = QUERY_NAMES.get(query);
  if (!name) throw new Error('Fixture mode: query is not registered in QUERY_NAMES: ' + query.slice(0, 80));
  const dir = env('FIXTURES_DIR') || defaultFixturesDir();
  const file = path.join(dir, `${name}.json`);
  if (!fs.existsSync(file)) {
    throw new Error(`Fixture mode: missing fixture file ${name}.json in ${dir} (needed for ${name})`);
  }
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (params && 'slug' in params) return (data?.[String(params.slug)] ?? null) as T;
  return data as T;
}

export async function sanityFetch<T = unknown>(query: string, params?: Record<string, unknown>): Promise<T> {
  if (env('USE_FIXTURES') === '1') return fixtureFetch<T>(query, params);
  return getClient().fetch<T>(query, params ?? {});
}

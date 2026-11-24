import { createClient } from '@sanity/client';

export function parseArgs(argv: string[]) {
  const get = (k: string) => { const i = argv.indexOf(`--${k}`); return i >= 0 ? argv[i + 1] : undefined; };
  const rawDs = get('dataset');
  if (rawDs?.startsWith('--')) throw new Error('--dataset needs a value');
  const dataset = get('dataset');
  if (!dataset) throw new Error('--dataset <name> is required');
  if (dataset === 'production' && !argv.includes('--allow-production')) throw new Error('Refusing to write to production without --allow-production');
  return { dataset, dryRun: argv.includes('--dry-run') };
}

export function makeClient(dataset: string) {
  const projectId = process.env.PUBLIC_SANITY_PROJECT_ID;
  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!projectId || !token) throw new Error('PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN must be set (root .env)');
  return createClient({ projectId, dataset, token, apiVersion: '2025-01-01', useCdn: false });
}

export const mediaCachePath = (dataset: string) => `.cache/media-map.${dataset}.json`;

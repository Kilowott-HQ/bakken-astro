import { sanityFetch } from './sanity';
import { SERVICES_QUERY, SETTINGS_QUERY } from './queries';
import type { SERVICES_QUERY_RESULT, SETTINGS_QUERY_RESULT } from '../sanity.types';

export interface SiteData {
  settings: SETTINGS_QUERY_RESULT;
  services: SERVICES_QUERY_RESULT;
}

let cached: Promise<SiteData> | undefined;

/** Site-wide data (settings + service list) for the header and footer, fetched once per build. */
export function getSiteData(): Promise<SiteData> {
  cached ??= Promise.all([
    sanityFetch<SETTINGS_QUERY_RESULT>(SETTINGS_QUERY),
    sanityFetch<SERVICES_QUERY_RESULT>(SERVICES_QUERY),
  ]).then(([settings, services]) => ({ settings, services: services ?? [] }));
  return cached;
}

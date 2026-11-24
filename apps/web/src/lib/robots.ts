type Env = Record<string, string | undefined>;

const defaultEnv = (): Env => ({
  VERCEL_ENV: (import.meta.env?.VERCEL_ENV as string | undefined) ?? process.env.VERCEL_ENV,
  PUBLIC_NOINDEX: (import.meta.env?.PUBLIC_NOINDEX as string | undefined) ?? process.env.PUBLIC_NOINDEX,
});

/**
 * True when the whole site must stay out of search results: the PUBLIC_NOINDEX=1 flag (staging on a
 * production-like build) or any build whose VERCEL_ENV is not "production" (previews, local).
 * Drives both robots.txt and the per-page robots meta tag.
 */
export function isNoindex(env: Env = defaultEnv()): boolean {
  return env.PUBLIC_NOINDEX === '1' || env.VERCEL_ENV !== 'production';
}

export function robotsTxt(site: string, env: Env = defaultEnv()): string {
  if (isNoindex(env)) return 'User-agent: *\nDisallow: /\n';
  return `User-agent: *\nAllow: /\n\nSitemap: ${site.replace(/\/+$/, '')}/sitemap-index.xml\n`;
}

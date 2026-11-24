import { describe, expect, it } from 'vitest';
import { isNoindex, robotsTxt } from '../../src/lib/robots';

const SITE = 'https://www.bakkenlandscape.com';

describe('robots', () => {
  it('production without the flag allows all and lists the sitemap', () => {
    const env = { VERCEL_ENV: 'production' };
    expect(isNoindex(env)).toBe(false);
    const txt = robotsTxt(SITE, env);
    expect(txt).toContain('Allow: /');
    expect(txt).not.toContain('Disallow: /\n');
    expect(txt).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
  });
  it('PUBLIC_NOINDEX=1 disallows everything even in production', () => {
    const env = { VERCEL_ENV: 'production', PUBLIC_NOINDEX: '1' };
    expect(isNoindex(env)).toBe(true);
    const txt = robotsTxt(SITE, env);
    expect(txt).toContain('Disallow: /');
    expect(txt).not.toContain('Sitemap:');
  });
  it('preview deployments disallow everything', () => {
    const env = { VERCEL_ENV: 'preview' };
    expect(isNoindex(env)).toBe(true);
    expect(robotsTxt(SITE, env)).toContain('Disallow: /');
  });
});

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sitemapFilter } from '../../src/lib/sitemap';

const cfg = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
const redirect = (source: string) => cfg.redirects.find((r: { source: string }) => r.source === source);

describe('vercel.json redirects', () => {
  const cases: [string, string][] = [
    ['/our-work/', '/projects/'],
    ['/category/:slug/', '/projects/?category=:slug'],
    ['/services/', '/#services'],
    ['/feed/', '/'],
    ['/:path*/feed/', '/'],
  ];
  for (const [source, destination] of cases) {
    it(`${source} -> ${destination} (permanent)`, () => {
      const r = redirect(source);
      expect(r, `missing redirect for ${source}`).toBeDefined();
      expect(r.destination).toBe(destination);
      expect(r.permanent).toBe(true);
    });
  }

  it('WordPress admin endpoints rewrite to the noindex /410/ page', () => {
    for (const source of ['/wp-admin/:path*', '/wp-login.php', '/xmlrpc.php']) {
      const r = cfg.rewrites.find((x: { source: string }) => x.source === source);
      expect(r, `missing rewrite for ${source}`).toBeDefined();
      expect(r.destination).toBe('/410/');
    }
  });
});

describe('sitemap filter', () => {
  it('excludes 404, 410, api and dev routes', () => {
    for (const p of ['/404/', '/410/', '/api/quote/', '/_dev/kitchen-sink/']) {
      expect(sitemapFilter(`https://www.bakkenlandscape.com${p}`), p).toBe(false);
    }
  });
  it('keeps normal pages', () => {
    for (const p of ['/', '/contact-us/', '/services/weekly-maintenance/', '/projects/']) {
      expect(sitemapFilter(`https://www.bakkenlandscape.com${p}`), p).toBe(true);
    }
  });
});

// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';
import { fileURLToPath } from 'node:url';
import { sitemapFilter } from './src/lib/sitemap';

/**
 * Dev-only component gallery at /_dev/kitchen-sink/. The route exists only when the build or dev
 * server runs with PUBLIC_KITCHEN_SINK=1 (the e2e suite does); normal builds never contain it.
 * @returns {import('astro').AstroIntegration}
 */
function kitchenSink() {
  return {
    name: 'bakken:kitchen-sink',
    hooks: {
      'astro:config:setup': ({ injectRoute }) => {
        if (process.env.PUBLIC_KITCHEN_SINK !== '1') return;
        injectRoute({ pattern: '/_dev/kitchen-sink', entrypoint: './src/dev/kitchen-sink.astro', prerender: true });
      },
    },
  };
}

/**
 * Path redirects, moved here from vercel.json because Railway ignores vercel.json. Astro redirects
 * match on path only, so these CANNOT move (they stay in vercel.json and are inactive on Railway):
 *  - the legacy WordPress `/?p=<id>` query-string redirects (p=43, 56-61, 64, 70, 92-95);
 *  - the /wp-admin/*, /wp-login.php and /xmlrpc.php rewrites to /410/ (rewrites, not redirects);
 *  - /category/:slug/ -> /projects/?category=:slug (Astro rejects a dynamic source with a static destination);
 *  - the /:path*\/feed/ wildcard (only /feed/ itself is moved).
 * Dropped on purpose: /services/ -> /#services (a real /services/ page is built in a later phase).
 */
/** @type {Record<string, { status: 301; destination: string }>} */
const redirects = {
  '/our-work/': { status: 301, destination: '/projects/' },
  '/feed/': { status: 301, destination: '/' },
  // Removed projects (not a maintenance or snow service): keep old links alive.
  '/cultus-lake-patio-fire-pit/': { status: 301, destination: '/projects/' },
  '/rosedale-acreage-perimeter-fence/': { status: 301, destination: '/projects/' },
  '/yarrow-community-field-renewal/': { status: 301, destination: '/projects/' },
  '/willow-creek-retreat/': { status: 301, destination: '/projects/' },
};

/**
 * Railway has no Vercel runtime: the @astrojs/vercel adapter emits .vercel/output, so there is no
 * dist/server/entry.mjs to start and the deploy crashes with MODULE_NOT_FOUND. Railway sets
 * RAILWAY_ENVIRONMENT_NAME at build time (DEPLOY_TARGET=railway forces the same locally). That build uses the
 * Node standalone adapter, which serves the prerendered pages and assets from dist/client and runs the
 * on-demand /api/quote route. Every other build keeps the Vercel adapter unchanged.
 */
const onRailway = Boolean(process.env.RAILWAY_ENVIRONMENT_NAME) || process.env.DEPLOY_TARGET === 'railway';

// https://astro.build/config
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://www.bakkenlandscape.com',
  trailingSlash: 'always',
  output: 'static',
  redirects,
  adapter: onRailway ? node({ mode: 'standalone' }) : vercel(),
  // read the monorepo-root .env for local dev/build (Vercel injects real env vars)
  vite: { envDir: fileURLToPath(new URL('../../', import.meta.url)) },
  integrations: [kitchenSink(), sitemap({ filter: sitemapFilter })],
});

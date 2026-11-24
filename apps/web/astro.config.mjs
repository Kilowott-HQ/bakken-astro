// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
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

// https://astro.build/config
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://www.bakkenlandscape.com',
  trailingSlash: 'always',
  output: 'static',
  adapter: vercel(),
  // read the monorepo-root .env for local dev/build (Vercel injects real env vars)
  vite: { envDir: fileURLToPath(new URL('../../', import.meta.url)) },
  integrations: [kitchenSink(), sitemap({ filter: sitemapFilter })],
});

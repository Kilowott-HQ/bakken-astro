import { defineCliConfig } from 'sanity/cli';

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'placeholder',
    dataset: process.env.SANITY_STUDIO_DATASET || 'development',
  },
  studioHost: 'bakken',
  deployment: { appId: 'm9l3q63ipu74f16y4stzzl0w' },
  typegen: {
    path: '../web/src/**/*.{ts,astro}',
    schema: './schema.json',
    generates: '../web/src/sanity.types.ts',
  },
});

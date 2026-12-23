import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schemas';
import { INDUSTRY_PAGES, SINGLETON_TYPES, structure } from './structure';

export default defineConfig({
  name: 'default',
  title: 'Bakken Landscape',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'placeholder',
  dataset: process.env.SANITY_STUDIO_DATASET || 'development',
  plugins: [structureTool({ structure })],
  schema: {
    types: schemaTypes,
    templates: (templates) => [
      ...templates.filter(({ schemaType }) => !SINGLETON_TYPES.includes(schemaType)),
      // One pre-filled "new" template per industry, used by the Industry pages desk group.
      ...INDUSTRY_PAGES.map((i) => ({
        id: `industryPage-${i.value}`,
        title: `${i.title} page`,
        schemaType: 'industryPage',
        value: { industry: i.value },
      })),
    ],
  },
  document: {
    newDocumentOptions: (prev) => prev.filter((item) => !SINGLETON_TYPES.includes(item.templateId)),
    actions: (prev, { schemaType }) =>
      SINGLETON_TYPES.includes(schemaType)
        ? prev.filter(({ action }) => action && !['delete', 'duplicate', 'unpublish'].includes(action))
        : prev,
  },
});

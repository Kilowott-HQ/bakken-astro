import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schemas';
import { SINGLETON_TYPES, structure } from './structure';

export default defineConfig({
  name: 'default',
  title: 'Bakken Landscape',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'placeholder',
  dataset: process.env.SANITY_STUDIO_DATASET || 'development',
  plugins: [structureTool({ structure })],
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({ schemaType }) => !SINGLETON_TYPES.includes(schemaType)),
  },
  document: {
    newDocumentOptions: (prev) => prev.filter((item) => !SINGLETON_TYPES.includes(item.templateId)),
    actions: (prev, { schemaType }) =>
      SINGLETON_TYPES.includes(schemaType)
        ? prev.filter(({ action }) => action && !['delete', 'duplicate', 'unpublish'].includes(action))
        : prev,
  },
});

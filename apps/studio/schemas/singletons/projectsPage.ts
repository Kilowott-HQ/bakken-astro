import { defineArrayMember, defineField, defineType } from 'sanity';

export const projectsPage = defineType({
  name: 'projectsPage',
  title: 'Projects page',
  type: 'document',
  fields: [
    defineField({ name: 'heroHeading', type: 'string' }),
    defineField({ name: 'heroText', type: 'text', rows: 3 }),
    defineField({ name: 'heroImage', type: 'imageWithAlt' }),
    defineField({ name: 'statsHeading', title: 'By the numbers heading', type: 'string' }),
    defineField({ name: 'stats', type: 'array', of: [defineArrayMember({ type: 'stat' })] }),
    defineField({ name: 'stepsHeading', title: 'What happens next heading', type: 'string' }),
    defineField({ name: 'steps', title: 'What happens next', type: 'array', of: [defineArrayMember({ type: 'step' })] }),
    defineField({ name: 'faqs', title: 'FAQs', type: 'array', of: [defineArrayMember({ type: 'reference', to: [{ type: 'faq' }] })] }),
    defineField({ name: 'seo', type: 'seo' }),
  ],
  preview: { prepare: () => ({ title: 'Projects page' }) },
});

import { defineArrayMember, defineField, defineType } from 'sanity';

const ref = (to: string) => defineArrayMember({ type: 'reference', to: [{ type: to }] });

export const service = defineType({
  name: 'service',
  title: 'Service',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: 'order', type: 'number', description: 'Sort order of the service cards' }),
    defineField({ name: 'eyebrow', type: 'string', description: 'e.g. "Routine Care"' }),
    defineField({ name: 'shortDescription', type: 'text', rows: 3, description: 'Used on cards' }),
    defineField({ name: 'hero', type: 'imageWithAlt' }),
    defineField({ name: 'includedItems', title: 'What is included', type: 'array', of: [defineArrayMember({ type: 'includedItem' })] }),
    defineField({ name: 'steps', title: 'How it works', type: 'array', of: [defineArrayMember({ type: 'step' })] }),
    defineField({ name: 'testimonials', type: 'array', of: [ref('testimonial')] }),
    defineField({ name: 'faqs', title: 'FAQs', type: 'array', of: [ref('faq')] }),
    defineField({ name: 'projectsHeading', title: 'Related projects heading', type: 'string' }),
    defineField({ name: 'projectsText', title: 'Related projects text', type: 'text', rows: 2 }),
    defineField({ name: 'relatedProjects', type: 'array', of: [ref('project')] }),
    defineField({ name: 'ctaHeading', title: 'CTA heading', type: 'string' }),
    defineField({ name: 'ctaText', title: 'CTA text', type: 'text', rows: 3 }),
    defineField({ name: 'seo', type: 'seo' }),
  ],
  orderings: [{ title: 'Order', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'title', subtitle: 'eyebrow' } },
});

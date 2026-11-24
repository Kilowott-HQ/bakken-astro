import { defineArrayMember, defineField, defineType } from 'sanity';

const ref = (to: string) => defineArrayMember({ type: 'reference', to: [{ type: to }] });

export const homePage = defineType({
  name: 'homePage',
  title: 'Home page',
  type: 'document',
  fields: [
    defineField({ name: 'trustBar', type: 'array', of: [defineArrayMember({ type: 'badge' })] }),
    defineField({
      name: 'hero',
      type: 'object',
      fields: [
        defineField({ name: 'eyebrow', title: 'Eyebrow banner', type: 'string' }),
        defineField({ name: 'headline', type: 'string' }),
        defineField({ name: 'sub', type: 'text', rows: 3 }),
        defineField({ name: 'primaryCtaLabel', type: 'string' }),
        defineField({ name: 'primaryCtaHref', type: 'string' }),
        defineField({ name: 'secondaryCtaLabel', type: 'string' }),
        defineField({ name: 'secondaryCtaHref', type: 'string' }),
        defineField({ name: 'image', type: 'imageWithAlt' }),
      ],
    }),
    defineField({ name: 'servicesHeading', type: 'string' }),
    defineField({ name: 'servicesText', type: 'text', rows: 3 }),
    defineField({ name: 'services', title: 'Service cards', type: 'array', of: [ref('service')] }),
    defineField({ name: 'audienceHeading', type: 'string', description: 'e.g. "A maintenance plan for every kind of property"' }),
    defineField({
      name: 'audiences',
      title: 'Audience cards (Residential / Commercial / Strata)',
      type: 'array',
      of: [defineArrayMember({ type: 'includedItem' })],
    }),
    defineField({ name: 'stepsHeading', title: 'How it works heading', type: 'string' }),
    defineField({ name: 'steps', title: 'How it works', type: 'array', of: [defineArrayMember({ type: 'step' })] }),
    defineField({
      name: 'about',
      title: 'Why us / about',
      type: 'object',
      fields: [
        defineField({ name: 'heading', type: 'string' }),
        defineField({ name: 'text', type: 'array', of: [defineArrayMember({ type: 'block' })] }),
        defineField({ name: 'image', type: 'imageWithAlt' }),
      ],
    }),
    defineField({ name: 'ourWorkHeading', title: 'Our work heading', type: 'string' }),
    defineField({ name: 'ourWorkProject', title: 'Our work before/after project', type: 'reference', to: [{ type: 'project' }] }),
    defineField({ name: 'testimonials', type: 'array', of: [ref('testimonial')] }),
    defineField({ name: 'badgeStrip', type: 'array', of: [defineArrayMember({ type: 'badge' })] }),
    defineField({ name: 'serviceAreaHeading', type: 'string' }),
    defineField({ name: 'serviceAreaText', type: 'text', rows: 3 }),
    defineField({ name: 'faqs', title: 'FAQs', type: 'array', of: [ref('faq')] }),
    defineField({ name: 'contactHeading', type: 'string' }),
    defineField({ name: 'contactText', type: 'text', rows: 3 }),
    defineField({ name: 'seo', type: 'seo' }),
  ],
  preview: { prepare: () => ({ title: 'Home page' }) },
});

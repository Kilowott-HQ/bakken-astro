import { defineArrayMember, defineField, defineType } from 'sanity';

const ref = (to: string) => defineArrayMember({ type: 'reference', to: [{ type: to }] });
const strings = [defineArrayMember({ type: 'string' })];

export const projectsPage = defineType({
  name: 'projectsPage',
  title: 'Projects page',
  type: 'document',
  fields: [
    defineField({ name: 'heroEyebrow', type: 'string', description: 'e.g. "Our Work"' }),
    defineField({ name: 'heroHeading', type: 'string' }),
    defineField({ name: 'heroText', type: 'text', rows: 3 }),
    defineField({ name: 'heroImage', type: 'imageWithAlt' }),
    defineField({ name: 'heroTrustPoints', type: 'array', of: strings }),
    defineField({ name: 'filterAllLabel', title: 'Filter "all" tab label', type: 'string', description: 'e.g. "All Projects"' }),
    defineField({ name: 'filterLabel', title: 'Filter accessible label', type: 'string' }),
    defineField({ name: 'featuredProject', type: 'reference', to: [{ type: 'project' }] }),
    defineField({ name: 'featuredEyebrow', type: 'string' }),
    defineField({ name: 'featuredHeading', type: 'string' }),
    defineField({ name: 'featuredText', type: 'text', rows: 3 }),
    defineField({ name: 'featuredServices', type: 'array', of: strings }),
    defineField({ name: 'statsEyebrow', type: 'string' }),
    defineField({ name: 'statsHeading', title: 'By the numbers heading', type: 'string' }),
    defineField({ name: 'statsText', type: 'text', rows: 2 }),
    defineField({ name: 'stats', type: 'array', of: [defineArrayMember({ type: 'stat' })] }),
    defineField({ name: 'testimonialsEyebrow', type: 'string' }),
    defineField({ name: 'testimonialsHeading', type: 'string' }),
    defineField({ name: 'testimonials', type: 'array', of: [ref('testimonial')] }),
    defineField({ name: 'faqEyebrow', type: 'string' }),
    defineField({ name: 'faqHeading', type: 'string' }),
    defineField({ name: 'faqBadges', title: 'FAQ side badges', type: 'array', of: [defineArrayMember({ type: 'string' })] }),
    defineField({ name: 'faqs', title: 'FAQs', type: 'array', of: [ref('faq')] }),
    defineField({ name: 'ctaEyebrow', title: 'CTA eyebrow', type: 'string' }),
    defineField({ name: 'ctaHeading', title: 'CTA heading', type: 'string' }),
    defineField({ name: 'ctaText', title: 'CTA text', type: 'text', rows: 3 }),
    defineField({ name: 'ctaNote', title: 'CTA note', type: 'string' }),
    defineField({ name: 'seo', type: 'seo' }),
  ],
  preview: { prepare: () => ({ title: 'Projects page' }) },
});

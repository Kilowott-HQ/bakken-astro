import { defineField, defineType } from 'sanity';

export const seo = defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  fields: [
    defineField({ name: 'metaTitle', title: 'Meta title', type: 'string' }),
    defineField({
      name: 'metaDescription',
      title: 'Meta description',
      type: 'text',
      rows: 3,
      validation: (Rule) => Rule.max(160).warning('Keep under 160 characters'),
    }),
    defineField({ name: 'ogImage', title: 'Social share image', type: 'imageWithAlt' }),
    defineField({ name: 'canonicalOverride', title: 'Canonical URL override', type: 'url' }),
    defineField({ name: 'noindex', title: 'Hide from search engines', type: 'boolean', initialValue: false }),
  ],
});

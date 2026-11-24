import { defineArrayMember, defineField, defineType } from 'sanity';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({ name: 'businessName', type: 'string' }),
    defineField({ name: 'phone', type: 'string' }),
    defineField({ name: 'email', type: 'string' }),
    defineField({
      name: 'address',
      type: 'object',
      fields: [
        defineField({ name: 'street', type: 'string' }),
        defineField({ name: 'city', type: 'string' }),
        defineField({ name: 'region', type: 'string' }),
        defineField({ name: 'postalCode', type: 'string' }),
        defineField({ name: 'country', type: 'string' }),
      ],
    }),
    defineField({ name: 'hours', type: 'text', rows: 4 }),
    defineField({
      name: 'rating',
      title: 'Google rating',
      type: 'object',
      fields: [
        defineField({ name: 'value', type: 'number' }),
        defineField({ name: 'count', type: 'number' }),
        defineField({ name: 'label', type: 'string', description: 'e.g. Based on {count}+ Google reviews' }),
        defineField({ name: 'reviewsUrl', title: 'Google reviews link', type: 'url', validation: (Rule) => Rule.uri({ scheme: ['https'] }) }),
        defineField({
          name: 'verified',
          type: 'boolean',
          initialValue: false,
          description: 'Rating structured data is only output when verified.',
        }),
      ],
    }),
    defineField({ name: 'trustBadges', type: 'array', of: [defineArrayMember({ type: 'badge' })] }),
    defineField({ name: 'certificationLogos', title: 'Certification and membership logos', type: 'array', of: [defineArrayMember({ type: 'imageWithAlt' })] }),
    defineField({ name: 'serviceAreaImage', title: 'Service area map image', type: 'imageWithAlt' }),
    defineField({ name: 'serviceAreaTowns', type: 'array', of: [defineArrayMember({ type: 'string' })] }),
    defineField({
      name: 'socialLinks',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'socialLink',
          fields: [
            defineField({ name: 'label', type: 'string' }),
            defineField({ name: 'url', type: 'url' }),
          ],
          preview: { select: { title: 'label', subtitle: 'url' } },
        }),
      ],
    }),
    defineField({
      name: 'ctaLabels',
      title: 'Button labels',
      type: 'object',
      fields: [
        defineField({ name: 'quote', title: 'Get a quote', type: 'string' }),
        defineField({ name: 'seeIncluded', title: "See what's included", type: 'string' }),
        defineField({ name: 'seeBeforeAfter', title: 'See before & after', type: 'string' }),
        defineField({ name: 'seeFeatured', title: 'See featured project', type: 'string' }),
        defineField({ name: 'clientLabel', title: 'Client label', type: 'string', description: 'e.g. "Client"' }),
      ],
    }),
    defineField({
      name: 'formMessages',
      title: 'Quote form messages',
      type: 'object',
      fields: [
        defineField({ name: 'success', type: 'text', rows: 2 }),
        defineField({ name: 'error', type: 'text', rows: 2, description: 'Use {phone} where the phone number should appear.' }),
        defineField({ name: 'noScript', title: 'No-JavaScript notice', type: 'text', rows: 2, description: 'Use {phone} and {email}; they become links.' }),
      ],
    }),
    defineField({ name: 'footerText', type: 'text', rows: 3 }),
    defineField({ name: 'footerCredit', title: 'Footer credit line', type: 'string', description: 'e.g. Built by iGrow' }),
    defineField({ name: 'defaultSeo', title: 'Default SEO', type: 'seo' }),
    defineField({ name: 'hubspotPortalId', title: 'HubSpot portal ID', type: 'string' }),
    defineField({ name: 'hubspotFormGuid', title: 'HubSpot form GUID', type: 'string' }),
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) },
});

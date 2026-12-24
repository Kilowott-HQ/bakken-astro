import { defineArrayMember, defineField, defineType } from 'sanity';

const LEAVE_EMPTY = 'Leave empty to use the standard text.';

export const careersPage = defineType({
  name: 'careersPage',
  title: 'Careers page',
  type: 'document',
  fields: [
    defineField({ name: 'heroEyebrow', title: 'Hero eyebrow', type: 'string', description: LEAVE_EMPTY }),
    defineField({ name: 'heroHeading', title: 'Hero heading (H1)', type: 'string', description: LEAVE_EMPTY }),
    defineField({ name: 'heroText', title: 'Hero text', type: 'text', rows: 3, description: LEAVE_EMPTY }),
    defineField({
      name: 'whyHeading',
      title: '"Why work with us" heading',
      type: 'string',
      description: 'The section only shows when it has text or points.',
    }),
    defineField({ name: 'whyText', title: '"Why work with us" text', type: 'text', rows: 3 }),
    defineField({
      name: 'whyPoints',
      title: '"Why work with us" points',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      description: 'Short lines. Only list things that are true.',
    }),
    defineField({
      name: 'roles',
      title: 'Open roles',
      type: 'array',
      description: 'Leave empty when there are no open roles: the "no open roles" message shows instead.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'role',
          fields: [
            defineField({ name: 'title', type: 'string', validation: (Rule) => Rule.required() }),
            defineField({ name: 'type', title: 'Type', type: 'string', description: 'e.g. Seasonal, Full-time' }),
            defineField({ name: 'location', type: 'string' }),
            defineField({ name: 'summary', type: 'text', rows: 3 }),
            defineField({ name: 'applyEmail', title: 'Apply by email', type: 'string', description: 'Email address. Use this or the link below.' }),
            defineField({ name: 'applyLink', title: 'Apply link', type: 'url', description: 'e.g. a job board or form. Used when there is no email.' }),
          ],
          preview: { select: { title: 'title', subtitle: 'type' } },
        }),
      ],
    }),
    defineField({ name: 'emptyHeading', title: 'No open roles: heading', type: 'string', description: LEAVE_EMPTY }),
    defineField({ name: 'emptyText', title: 'No open roles: text', type: 'text', rows: 2, description: LEAVE_EMPTY }),
    defineField({ name: 'ctaHeading', title: 'Closing call to action: heading', type: 'string', description: LEAVE_EMPTY }),
    defineField({ name: 'ctaText', title: 'Closing call to action: text', type: 'text', rows: 2, description: LEAVE_EMPTY }),
    defineField({ name: 'seo', type: 'seo' }),
  ],
  preview: { prepare: () => ({ title: 'Careers page' }) },
});

import { defineArrayMember, defineField, defineType } from 'sanity';

export const INDUSTRY_OPTIONS = [
  { title: 'Residential', value: 'residential' },
  { title: 'Commercial', value: 'commercial' },
  { title: 'Strata', value: 'strata' },
] as const;

const LEAVE_EMPTY = 'Leave empty to use the standard text.';

export const industryPage = defineType({
  name: 'industryPage',
  title: 'Industry page',
  type: 'document',
  fields: [
    defineField({
      name: 'industry',
      type: 'string',
      options: { list: [...INDUSTRY_OPTIONS], layout: 'radio' },
      validation: (Rule) =>
        Rule.required().custom(async (value, context) => {
          if (!value) return true;
          const id = (context.document?._id ?? '').replace(/^drafts\./, '');
          const client = context.getClient({ apiVersion: '2025-02-19' });
          const count = await client.fetch<number>(
            'count(*[_type == "industryPage" && industry == $industry && !(_id in [$id, "drafts." + $id])])',
            { industry: value, id },
          );
          return count === 0 ? true : 'There is already a page for this industry.';
        }),
    }),
    defineField({ name: 'eyebrow', type: 'string', description: LEAVE_EMPTY }),
    defineField({ name: 'heading', title: 'Heading (H1)', type: 'string', description: LEAVE_EMPTY }),
    defineField({ name: 'lead', title: 'Intro text', type: 'text', rows: 2, description: LEAVE_EMPTY }),
    defineField({ name: 'servicesHeading', title: 'Services heading', type: 'string', description: LEAVE_EMPTY }),
    defineField({ name: 'servicesText', title: 'Services intro', type: 'text', rows: 2, description: LEAVE_EMPTY }),
    defineField({
      name: 'services',
      title: 'Service cards',
      description: 'Leave empty to use the standard cards. Six fit the grid best.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'industryService',
          fields: [
            defineField({ name: 'title', type: 'string', validation: (Rule) => Rule.required() }),
            defineField({ name: 'text', type: 'text', rows: 2 }),
            defineField({ name: 'href', title: 'Link', type: 'string', description: 'e.g. /services/weekly-maintenance/' }),
          ],
          preview: { select: { title: 'title', subtitle: 'text' } },
        }),
      ],
    }),
    defineField({ name: 'expectHeading', title: '"What to expect" heading', type: 'string', description: LEAVE_EMPTY }),
    defineField({ name: 'expect', title: '"What to expect" items', type: 'array', of: [defineArrayMember({ type: 'string' })], description: 'Leave empty to use the standard items.' }),
    defineField({ name: 'fitHeading', title: '"A good fit if" heading', type: 'string', description: LEAVE_EMPTY }),
    defineField({ name: 'fit', title: '"A good fit if" lines', type: 'array', of: [defineArrayMember({ type: 'string' })], description: 'Leave empty to use the standard lines.' }),
  ],
  preview: {
    select: { industry: 'industry', heading: 'heading' },
    prepare: ({ industry, heading }) => ({
      title: INDUSTRY_OPTIONS.find((o) => o.value === industry)?.title ?? 'Industry page',
      subtitle: heading,
    }),
  },
});

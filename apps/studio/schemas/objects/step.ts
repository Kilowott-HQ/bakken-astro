import { defineField, defineType } from 'sanity';

export const step = defineType({
  name: 'step',
  title: 'Step',
  type: 'object',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({ name: 'duration', type: 'string' }),
    defineField({ name: 'text', type: 'text', rows: 3 }),
  ],
  preview: { select: { title: 'title', subtitle: 'duration' } },
});

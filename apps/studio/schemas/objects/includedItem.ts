import { defineField, defineType } from 'sanity';

export const includedItem = defineType({
  name: 'includedItem',
  title: 'Included item',
  type: 'object',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({ name: 'text', type: 'text', rows: 3 }),
    defineField({ name: 'icon', type: 'image' }),
  ],
  preview: { select: { title: 'title', media: 'icon' } },
});

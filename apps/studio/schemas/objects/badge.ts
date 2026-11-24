import { defineField, defineType } from 'sanity';

export const badge = defineType({
  name: 'badge',
  title: 'Badge',
  type: 'object',
  fields: [
    defineField({ name: 'label', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({ name: 'icon', type: 'image' }),
  ],
  preview: { select: { title: 'label', media: 'icon' } },
});

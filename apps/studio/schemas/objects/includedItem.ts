import { defineField, defineType } from 'sanity';

export const includedItem = defineType({
  name: 'includedItem',
  title: 'Included item',
  type: 'object',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({ name: 'text', type: 'text', rows: 3 }),
    defineField({ name: 'icon', type: 'image' }),
    defineField({ name: 'image', type: 'imageWithAlt', description: 'Optional photo shown while this item is active. Falls back to the section photo.' }),
  ],
  preview: { select: { title: 'title', media: 'icon' } },
});

import { defineField, defineType } from 'sanity';
import { requireAltText } from '../../lib/validation';

export const imageWithAlt = defineType({
  name: 'imageWithAlt',
  title: 'Image',
  type: 'image',
  options: { hotspot: true },
  fields: [
    defineField({
      name: 'alt',
      title: 'Alt text',
      type: 'string',
      validation: (Rule) => Rule.custom((v) => requireAltText(v as string | undefined)),
    }),
  ],
});

import { defineField, defineType } from 'sanity';

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimonial',
  type: 'document',
  fields: [
    defineField({ name: 'quote', type: 'text', rows: 4, validation: (Rule) => Rule.required() }),
    defineField({ name: 'attribution', type: 'string' }),
    defineField({ name: 'locationOrType', title: 'Location or property type', type: 'string' }),
    defineField({ name: 'rating', type: 'number', validation: (Rule) => Rule.min(1).max(5) }),
    defineField({
      name: 'verified',
      type: 'boolean',
      initialValue: false,
      description: 'Only verified testimonials appear in Review structured data.',
    }),
    defineField({ name: 'videoUrl', title: 'Video URL', type: 'url' }),
    defineField({ name: 'videoThumbnail', type: 'imageWithAlt' }),
  ],
  preview: { select: { title: 'attribution', subtitle: 'quote' } },
});

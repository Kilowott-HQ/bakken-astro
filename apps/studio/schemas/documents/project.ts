import { defineArrayMember, defineField, defineType } from 'sanity';
import { reservedSlugValidator } from '../../lib/validation';

export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required().custom(reservedSlugValidator),
    }),
    defineField({ name: 'category', type: 'reference', to: [{ type: 'projectCategory' }] }),
    defineField({ name: 'location', type: 'string' }),
    defineField({ name: 'duration', type: 'string' }),
    defineField({ name: 'heroImage', type: 'imageWithAlt' }),
    defineField({ name: 'brief', type: 'array', of: [defineArrayMember({ type: 'block' })] }),
    defineField({ name: 'gallery', title: 'Gallery (Explore the space)', type: 'array', of: [defineArrayMember({ type: 'imageWithAlt' })] }),
    defineField({ name: 'beforeImage', type: 'imageWithAlt' }),
    defineField({ name: 'afterImage', type: 'imageWithAlt' }),
    defineField({ name: 'scopeOfWork', type: 'array', of: [defineArrayMember({ type: 'string' })] }),
    defineField({ name: 'phases', type: 'array', of: [defineArrayMember({ type: 'step' })] }),
    defineField({ name: 'stats', type: 'array', of: [defineArrayMember({ type: 'stat' })] }),
    defineField({ name: 'testimonial', type: 'reference', to: [{ type: 'testimonial' }] }),
    defineField({ name: 'legacyBody', type: 'text', hidden: true, description: 'Imported WordPress HTML, for editor reference only' }),
    defineField({ name: 'seo', type: 'seo' }),
  ],
  preview: { select: { title: 'title', subtitle: 'location', media: 'heroImage' } },
});

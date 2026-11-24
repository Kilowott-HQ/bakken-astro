import { defineArrayMember, defineField, defineType } from 'sanity';

export const faq = defineType({
  name: 'faq',
  title: 'FAQ',
  type: 'document',
  fields: [
    defineField({ name: 'question', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({ name: 'answer', type: 'array', of: [defineArrayMember({ type: 'block' })] }),
    defineField({
      name: 'tags',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      options: { layout: 'tags' },
      description: 'Used to reuse FAQs per page or service.',
    }),
  ],
  preview: { select: { title: 'question' } },
});

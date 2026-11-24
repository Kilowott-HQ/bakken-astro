import { defineArrayMember, defineField, defineType } from 'sanity';

const strings = [defineArrayMember({ type: 'string' })];

export const contactPage = defineType({
  name: 'contactPage',
  title: 'Contact page',
  type: 'document',
  fields: [
    defineField({ name: 'heroImage', title: 'Hero background image', type: 'imageWithAlt' }),
    defineField({ name: 'heroEyebrow', type: 'string', description: 'e.g. "Let\'s talk"' }),
    defineField({ name: 'heroHeading', type: 'string' }),
    defineField({ name: 'heroText', type: 'text', rows: 3 }),
    defineField({ name: 'area', title: 'Area line', type: 'string', description: 'e.g. "Serving the Fraser Valley area"' }),
    defineField({ name: 'pullQuote', type: 'string' }),
    defineField({ name: 'notes', title: 'Notes under the contact details', type: 'array', of: strings }),
    defineField({ name: 'formHeading', title: 'Quote form heading', type: 'string' }),
    defineField({ name: 'formNote', title: 'Quote form note', type: 'string' }),
    defineField({ name: 'stepsEyebrow', type: 'string' }),
    defineField({ name: 'stepsHeading', title: 'What happens next heading', type: 'string' }),
    defineField({ name: 'stepsText', type: 'text', rows: 2 }),
    defineField({ name: 'steps', title: 'What happens next', type: 'array', of: [defineArrayMember({ type: 'step' })] }),
    defineField({ name: 'faqEyebrow', type: 'string' }),
    defineField({ name: 'faqHeading', type: 'string' }),
    defineField({ name: 'faqBadges', type: 'array', of: strings }),
    defineField({ name: 'faqs', title: 'FAQs', type: 'array', of: [defineArrayMember({ type: 'reference', to: [{ type: 'faq' }] })] }),
    defineField({ name: 'footnote', type: 'string' }),
    defineField({ name: 'seo', type: 'seo' }),
  ],
  preview: { prepare: () => ({ title: 'Contact page' }) },
});

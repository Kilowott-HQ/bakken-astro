import type { StructureResolver } from 'sanity/structure';

export const SINGLETONS = [
  { id: 'siteSettings', title: 'Settings' },
  { id: 'homePage', title: 'Home' },
  { id: 'projectsPage', title: 'Projects page' },
  { id: 'contactPage', title: 'Contact page' },
] as const;

export const SINGLETON_TYPES: string[] = SINGLETONS.map((s) => s.id);

const LISTS = [
  { type: 'service', title: 'Services' },
  { type: 'project', title: 'Projects' },
  { type: 'projectCategory', title: 'Categories' },
  { type: 'testimonial', title: 'Testimonials' },
  { type: 'faq', title: 'FAQs' },
  { type: 'page', title: 'Pages' },
] as const;

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      ...SINGLETONS.map((s) =>
        S.listItem()
          .title(s.title)
          .id(s.id)
          .child(S.document().schemaType(s.id).documentId(s.id).title(s.title)),
      ),
      S.divider(),
      ...LISTS.map((l) => S.documentTypeListItem(l.type).title(l.title)),
    ]);

import type { StructureResolver } from 'sanity/structure';

export const SINGLETONS = [
  { id: 'siteSettings', title: 'Settings' },
  { id: 'homePage', title: 'Home' },
  { id: 'projectsPage', title: 'Projects page' },
  { id: 'contactPage', title: 'Contact page' },
  { id: 'careersPage', title: 'Careers page' },
] as const;

export const SINGLETON_TYPES: string[] = SINGLETONS.map((s) => s.id);

export const INDUSTRY_PAGES = [
  { value: 'residential', title: 'Residential' },
  { value: 'commercial', title: 'Commercial' },
  { value: 'strata', title: 'Strata' },
] as const;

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
      S.listItem()
        .title('Industry pages')
        .id('industryPages')
        .child(
          S.list()
            .title('Industry pages')
            .items(
              INDUSTRY_PAGES.map((i) =>
                S.listItem()
                  .title(i.title)
                  .id(`industryPage-${i.value}`)
                  .child(
                    S.documentList()
                      .title(i.title)
                      .apiVersion('2025-02-19')
                      .filter('_type == "industryPage" && industry == $industry')
                      .params({ industry: i.value })
                      .initialValueTemplates([S.initialValueTemplateItem(`industryPage-${i.value}`)]),
                  ),
              ),
            ),
        ),
    ]);

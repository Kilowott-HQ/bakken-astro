import type { SchemaTypeDefinition } from 'sanity';
import { badge } from './objects/badge';
import { imageWithAlt } from './objects/imageWithAlt';
import { includedItem } from './objects/includedItem';
import { seo } from './objects/seo';
import { stat } from './objects/stat';
import { step } from './objects/step';
import { faq } from './documents/faq';
import { industryPage } from './documents/industryPage';
import { page } from './documents/page';
import { project } from './documents/project';
import { projectCategory } from './documents/projectCategory';
import { service } from './documents/service';
import { testimonial } from './documents/testimonial';
import { careersPage } from './singletons/careersPage';
import { contactPage } from './singletons/contactPage';
import { homePage } from './singletons/homePage';
import { projectsPage } from './singletons/projectsPage';
import { siteSettings } from './singletons/siteSettings';

export const schemaTypes: SchemaTypeDefinition[] = [
  seo,
  imageWithAlt,
  step,
  stat,
  includedItem,
  badge,
  service,
  project,
  projectCategory,
  testimonial,
  faq,
  industryPage,
  page,
  siteSettings,
  homePage,
  projectsPage,
  contactPage,
  careersPage,
];

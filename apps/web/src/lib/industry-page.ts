/**
 * Industry page content: Sanity (industryPage doc) wins field by field; an empty field falls back to the copy in
 * lib/industry-content.ts (and then to the nav / CMS audience defaults). Sections with no items stay hidden.
 */
import { compact } from './content';
import type { IndustryCard, IndustryContent } from './industry-content';

interface Cms {
  eyebrow?: string | null;
  heading?: string | null;
  lead?: string | null;
  servicesHeading?: string | null;
  servicesText?: string | null;
  services?: ReadonlyArray<{ title?: string | null; text?: string | null; href?: string | null } | null> | null;
  expectHeading?: string | null;
  expect?: ReadonlyArray<string | null> | null;
  fitHeading?: string | null;
  fit?: ReadonlyArray<string | null> | null;
}

interface Defaults {
  eyebrow: string;
  heading: string;
  lead: string;
  servicesHeading: string;
  servicesText: string | null;
  /** Used for the cards when neither Sanity nor the code content has any. */
  serviceCards: ReadonlyArray<IndustryCard>;
}

const str = (v: string | null | undefined) => v?.trim() || null;
const strings = (a: ReadonlyArray<string | null> | null | undefined) => compact(a).map((s) => s.trim()).filter(Boolean);

export function resolveIndustryPage(cms: Cms | null | undefined, content: IndustryContent | undefined, d: Defaults) {
  const cmsCards = compact(cms?.services)
    .filter((s) => s.title?.trim())
    .map((s) => ({ title: (s.title as string).trim(), text: s.text?.trim() ?? '', href: s.href?.trim() || '' }));
  const cmsExpect = strings(cms?.expect);
  const cmsFit = strings(cms?.fit);
  const usingCmsCards = cmsCards.length > 0;
  return {
    eyebrow: str(cms?.eyebrow) ?? d.eyebrow,
    heading: str(cms?.heading) ?? d.heading,
    lead: str(cms?.lead) ?? content?.lead ?? d.lead,
    servicesHeading: str(cms?.servicesHeading) ?? content?.cardsHeading ?? d.servicesHeading,
    servicesText: str(cms?.servicesText) ?? (content ? (content.cardsLead ?? null) : d.servicesText),
    cards: usingCmsCards ? cmsCards : [...(content?.cards ?? d.serviceCards)],
    expectHeading: str(cms?.expectHeading) ?? content?.expectHeading ?? null,
    expect: cmsExpect.length ? cmsExpect : [...(content?.expect ?? [])],
    fitHeading: str(cms?.fitHeading) ?? content?.fitHeading ?? null,
    fit: cmsFit.length ? cmsFit : [...(content?.fit ?? [])],
  };
}

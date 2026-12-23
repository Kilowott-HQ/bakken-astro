/**
 * Per-industry page copy (text only, no images). Only Residential has its own content for now; Commercial and Strata
 * fall back to the services list. Each section is hidden when its array is empty. Edit the text here.
 */
export interface IndustryCard {
  title: string;
  text: string;
  href: string;
}

export interface IndustryContent {
  /** Intro lead; falls back to the CMS audience text / nav fallback when absent. */
  lead?: string;
  cardsHeading: string;
  cardsLead?: string;
  cards: readonly IndustryCard[];
  expectHeading: string;
  expect: readonly string[];
  fitHeading: string;
  fit: readonly string[];
}

const WEEKLY = '/services/weekly-maintenance/';

export const INDUSTRY_CONTENT: Partial<Record<string, IndustryContent>> = {
  residential: {
    lead: 'Your yard kept tidy every week without the effort. Same crew, set visit day, no surprises.',
    cardsHeading: 'What we take care of',
    cardsLead: 'Regular upkeep for homes, townhomes, and acreage.',
    cards: [
      { title: 'Lawn care', text: 'Mowing, trimming, and edging on a set weekly schedule in season.', href: WEEKLY },
      { title: 'Garden & bed maintenance', text: 'Weeding, edging, and tidy beds through the growing season.', href: WEEKLY },
      { title: 'Seasonal cleanups', text: 'Spring and fall cleanups to reset the yard for the season ahead.', href: '/services/seasonal-cleanups/' },
      { title: 'Pruning & hedge trimming', text: 'Hedges and shrubs shaped and kept in check, a few times a year.', href: WEEKLY },
      { title: 'Fertilization & weed control', text: 'A seasonal program to keep the lawn thick and weeds down.', href: WEEKLY },
      { title: 'Snow & ice control', text: 'Clearing and de-icing for driveways and walkways in winter.', href: '/services/snow-ice-control/' },
    ],
    expectHeading: 'What to expect',
    expect: [
      'The same crew, each visit',
      "A set visit day, so you know when we're coming",
      'A short note after every visit',
      'A reply to your request within one business day',
    ],
    fitHeading: 'A good fit if',
    fit: [
      'You want the yard looked after without managing it yourself',
      "You'd rather have one regular crew than a different contractor each time",
      'You want a clear plan and a monthly price, not surprise invoices',
    ],
  },
};

/**
 * Per-industry page copy (text only, no images), keyed by industry slug. An industry without an entry lists the
 * services as plain cards. Each section is hidden when its array is empty. Edit the text here.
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
const CLEANUPS = '/services/seasonal-cleanups/';
const SNOW = '/services/snow-ice-control/';

export const INDUSTRY_CONTENT: Partial<Record<string, IndustryContent>> = {
  residential: {
    lead: 'Your yard kept tidy every week without the effort. Same crew, set visit day, no surprises.',
    cardsHeading: 'What we take care of',
    cardsLead: 'Regular upkeep for homes, townhomes, and acreage.',
    cards: [
      { title: 'Lawn care', text: 'Mowing, trimming, and edging on a set weekly schedule in season.', href: WEEKLY },
      { title: 'Garden & bed maintenance', text: 'Weeding, edging, and tidy beds through the growing season.', href: WEEKLY },
      { title: 'Seasonal cleanups', text: 'Spring and fall cleanups to reset the yard for the season ahead.', href: CLEANUPS },
      { title: 'Pruning & hedge trimming', text: 'Hedges and shrubs shaped and kept in check, a few times a year.', href: WEEKLY },
      { title: 'Fertilization & weed control', text: 'A seasonal program to keep the lawn thick and weeds down.', href: WEEKLY },
      { title: 'Snow & ice control', text: 'Clearing and de-icing for driveways and walkways in winter.', href: SNOW },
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
  commercial: {
    lead: 'A professional appearance, safe walkways, and predictable scheduling across every site you manage.',
    cardsHeading: 'What we take care of',
    cardsLead: 'Regular upkeep for offices, retail, and business properties.',
    cards: [
      { title: 'Lawn care', text: 'Mowing, trimming, and edging on a set weekly schedule in season.', href: WEEKLY },
      { title: 'Beds & grounds', text: 'Weeding, edging, and litter pick-up so entrances stay presentable.', href: WEEKLY },
      { title: 'Seasonal cleanups', text: 'Spring and fall cleanups across the whole site.', href: CLEANUPS },
      { title: 'Pruning & hedge trimming', text: 'Hedges and shrubs kept neat and clear of walkways and signs.', href: WEEKLY },
      { title: 'Fertilization & weed control', text: 'A seasonal program that keeps turf healthy and weed-free.', href: WEEKLY },
      { title: 'Snow & ice control', text: 'Clearing and de-icing for lots, entrances, and walkways.', href: SNOW },
    ],
    expectHeading: 'What to expect',
    expect: [
      'The same crew on your property each visit',
      'A set visit day within a stated window',
      'A visit note or photo after every service',
      'One named contact for your property',
    ],
    fitHeading: 'A good fit if',
    fit: [
      'You manage one or more commercial sites and want one maintenance provider',
      'Curb appeal and safe walkways matter to your tenants and customers',
      'You want predictable scheduling and clear reporting',
    ],
  },
  strata: {
    lead: 'Clear communication, annual plans, and reliable service that protects long-term property value.',
    cardsHeading: 'What we take care of',
    cardsLead: 'Regular upkeep for strata and multi-unit communities.',
    cards: [
      { title: 'Lawn care', text: 'Mowing, trimming, and edging across common areas on a set schedule.', href: WEEKLY },
      { title: 'Common-area beds', text: 'Weeding, edging, and tidy beds around entrances and shared spaces.', href: WEEKLY },
      { title: 'Seasonal cleanups', text: 'Spring and fall cleanups for the whole community.', href: CLEANUPS },
      { title: 'Pruning & hedge trimming', text: 'Hedges and shrubs shaped and kept in check.', href: WEEKLY },
      { title: 'Fertilization & weed control', text: 'A seasonal program for healthy common-area lawns.', href: WEEKLY },
      { title: 'Snow & ice control', text: 'Clearing and de-icing for shared walkways and entrances in winter.', href: SNOW },
    ],
    expectHeading: 'What to expect',
    expect: [
      'A written annual plan, so the council knows what is covered',
      'A set visit day within a stated window',
      'A visit note or photo after every service',
      'One named contact for the strata manager',
    ],
    fitHeading: 'A good fit if',
    fit: [
      'You are a strata manager or council member who wants one reliable provider',
      'You need clear communication you can pass on to owners',
      'You want an annual plan with a predictable monthly cost',
    ],
  },
};

/**
 * Invented fixture content for the dev-only kitchen sink. People and reviews are fictional;
 * marketing copy follows the Figma frames. No real customer data.
 */
import type {
  FaqItem,
  ImageWithAlt,
  IncludedItem,
  ProjectSummary,
  Stat,
  Step,
  Testimonial,
  Badge,
} from '../lib/types';

/** An image object with no Sanity asset (the kitchen sink renders local fallbacks instead). */
export const noAsset = (alt: string): ImageWithAlt => ({ alt, crop: null, hotspot: null, asset: null });

const block = (key: string, text: string, link?: { href: string; text: string }) => ({
  _type: 'block' as const,
  _key: key,
  style: 'normal' as const,
  markDefs: link ? [{ _type: 'link' as const, _key: `${key}l`, href: link.href }] : [],
  children: [
    { _type: 'span' as const, _key: `${key}a`, text, marks: [] },
    ...(link ? [{ _type: 'span' as const, _key: `${key}b`, text: link.text, marks: [`${key}l`] }] : []),
  ],
});

export const homeSteps: Step[] = [
  {
    _key: 's1',
    title: 'Tell us about your property',
    duration: null,
    text: 'Share the property type, location, and the work you need. You’ll hear back within one business day.',
  },
  {
    _key: 's2',
    title: 'Walk the site together',
    duration: null,
    text: 'We tour the property with you, agree on the scope, and set a visit schedule for each season.',
  },
  {
    _key: 's3',
    title: 'Same crew, same day',
    duration: null,
    text: 'Your crew arrives on your set day, and you get an update after every visit.',
  },
];

export const projectPhases: Step[] = [
  { _key: 'p1', title: 'Consultation & Site Walk', duration: 'Week 1', text: 'Measured the lot, tested drainage, and discussed family space use.' },
  { _key: 'p2', title: 'Design & Planning', duration: 'Week 2', text: 'Designed patio and planting, sourced cedar, pavers, and secured fence permit.' },
  { _key: 'p3', title: 'Build & Installation', duration: 'Weeks 3-5', text: 'Grading, base work, fence build, paver install, planting in that order, weather permitting.' },
  { _key: 'p4', title: 'Walkthrough & Handoff', duration: 'Week 6', text: 'Final walkthrough done, lighting timers set, first maintenance visit booked.' },
];

export const testimonials: Testimonial[] = [
  {
    _id: 't1',
    quote: 'The crew has looked after our yard for two seasons now and it has never looked better. Always on time.',
    attribution: 'Jordan Avery',
    locationOrType: 'Weekly Maintenance',
    rating: 4.8,
    verified: true,
    videoUrl: 'https://example.com/video/1',
    videoThumbnail: noAsset('Garden in bloom'),
  },
  {
    _id: 't2',
    quote: 'Patient with every question and careful with the details. Quality work at a fair price.',
    attribution: 'Priya Natarajan',
    locationOrType: 'Backyard Renovation',
    rating: 5,
    verified: true,
    videoUrl: 'https://example.com/video/2',
    videoThumbnail: noAsset('Backyard after renovation'),
  },
  {
    _id: 't3',
    quote: 'We manage several properties and this is the only crew we call. Reliable, thorough, always sharp.',
    attribution: 'Sam Whitfield',
    locationOrType: 'Commercial Property',
    rating: 5,
    verified: false,
    videoUrl: null,
    videoThumbnail: null,
  },
];

export const badges: Badge[] = [
  'Google Reviews',
  'BBB A+ Accredited',
  'State Licensed',
  'Fully Insured',
  'ICPI Certified',
  'NALP Member',
  'Belgard Authorized',
].map((label, i) => ({ _key: `b${i}`, label, icon: null }));

export const faqBadges: Badge[] = ['Fully Licensed & Insured', 'Satisfaction Guaranteed', '20+ Years Experience', 'No Hidden Fees'].map(
  (label, i) => ({ _key: `fb${i}`, label, icon: null }),
);

export const faqs: FaqItem[] = [
  { _id: 'f1', question: 'How fast can I get an estimate?', tags: null, answer: [block('a1', 'Within 24 hours of our first visit to the area.')] },
  {
    _id: 'f2',
    question: 'Are you licensed and insured?',
    tags: null,
    answer: [block('a2', 'Yes. Certificates are available on request — ', { href: '/contact-us/', text: 'ask our office' })],
  },
  { _id: 'f3', question: 'Do you offer warranties?', tags: null, answer: [block('a3', 'Installations carry a workmanship warranty; details come with your quote.')] },
  { _id: 'f4', question: 'Do you handle both residential and commercial?', tags: null, answer: [block('a4', 'Both — from single homes to multi-site commercial grounds.')] },
  { _id: 'f5', question: "What's the typical project timeline?", tags: null, answer: [block('a5', 'Most projects run two to six weeks depending on scope and weather.')] },
];

const project = (
  id: string,
  title: string,
  slug: string,
  category: string,
  location: string,
  duration: string,
): ProjectSummary => ({
  _id: id,
  title,
  slug,
  summary: null,
  category: { title: category, slug: category.toLowerCase().replace(/\W+/g, '-') },
  location,
  duration,
  heroImage: noAsset(''),
});

export const projects: Array<{ project: ProjectSummary; summary: string }> = [
  {
    project: project('pr1', 'Lakeside Strata Grounds Program', 'lakeside-strata-grounds', 'Maintenance', 'Exampleville', 'Ongoing'),
    summary: 'Weekly mowing, seasonal colour rotations, and bed care keeping a 140-unit strata looking sharp.',
  },
  {
    project: project('pr2', 'Valley Commercial Grounds', 'valley-commercial-grounds', 'Facility Mgmt', 'Sampleton', 'Year-round'),
    summary: 'Complete grounds upkeep for commercial property, including landscaping and access routes.',
  },
  {
    project: project('pr3', 'Downtown Retail Plaza', 'downtown-retail-plaza', 'Snow Removal', 'Exampleville', 'Seasonal'),
    summary: '24/7 winter response clearing lots and walkways for a five-tenant retail plaza.',
  },
];

export const stats: Stat[] = [
  { _key: 'st1', value: '1,850 sq ft', label: 'Backyard reclaimed' },
  { _key: 'st2', value: '1 year', label: 'Complete maintenance' },
  { _key: 'st3', value: '6 weeks', label: 'Start to finish' },
];

export const included: IncludedItem[] = [
  ['Mowing', 'Regular mowing for a clean, even lawn, kept at the right height all season.'],
  ['Edging', 'Crisp edges along beds, paths and driveways for a sharp, finished look.'],
  ['Trimming', 'Careful string trimming around fences, trees and tight spots the mower can’t reach.'],
  ['Fertilisation', 'Seasonal feeding programs that build thick, healthy, green turf.'],
  ['Weed control', 'Targeted treatments that keep weeds out of lawns and garden beds.'],
  ['Leaf blowing', 'Fast clearing of leaves and debris from lawns, beds and hard surfaces.'],
].map(([title, text], i) => ({ _key: `i${i}`, title, text, icon: null }));

export const richText = [
  {
    _type: 'block' as const,
    _key: 'r1',
    style: 'h3' as const,
    markDefs: [],
    children: [{ _type: 'span' as const, _key: 'r1a', text: 'Portable Text', marks: [] }],
  },
  block('r2', 'Body copy with an inline link that is exempt from tap-target sizing: ', {
    href: 'https://example.com/',
    text: 'example link',
  }),
  {
    _type: 'block' as const,
    _key: 'r3',
    style: 'normal' as const,
    listItem: 'bullet' as const,
    level: 1,
    markDefs: [],
    children: [{ _type: 'span' as const, _key: 'r3a', text: 'Bullet one', marks: ['strong'] }],
  },
  {
    _type: 'block' as const,
    _key: 'r4',
    style: 'normal' as const,
    listItem: 'bullet' as const,
    level: 1,
    markDefs: [],
    children: [{ _type: 'span' as const, _key: 'r4a', text: 'Bullet two', marks: ['em'] }],
  },
];

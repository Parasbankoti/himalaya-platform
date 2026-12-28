/**
 * Content for the school homepage.
 *
 * Everything here comes from the school's current website (himalayaschool.edu.in),
 * except items marked `sample`, which are placeholders until staff post real ones.
 * Once the API exists, notices and events will be loaded from it instead.
 */

export const school = {
  name: 'Himalaya Inter College',
  fullName: 'KMSB Himalaya Inter College',
  place: 'Chaukori, Uttarakhand',
  tagline: 'Where mountains meet opportunity',
  // Hindi tagline: to be checked by the school before publishing.
  taglineHi: 'जहाँ पहाड़ अवसर से मिलते हैं',
  founded: 1999,
  students: 948,
  society: 'Himalaya Sikshya Nidhi Samiti',
  supporter: 'Himalayan Education Foundation',
  supporterPlace: 'New Hampshire, USA',
  address: ['NH309A, Chaukori', 'Uttarakhand 262531'],
  phones: [
    { display: '96273 88565', tel: '+919627388565' },
    { display: '97569 12727', tel: '+919756912727' },
  ],
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Himalaya+Inter+College+Chaukori',
  appUrl: 'https://play.google.com/store/apps/details?id=com.mrsoft.himalaya',
  youtubeUrl: 'https://www.youtube.com/@himalayaintercollagechauko7143',
} as const;

export type Notice = {
  date: string; // ISO date
  title: string;
  sample?: boolean;
};

export const notices: Notice[] = [
  { date: '2027-01-02', title: 'School reopens after the winter break', sample: true },
  { date: '2026-12-20', title: 'Admission enquiries open for 2027-28', sample: true },
  { date: '2026-11-18', title: 'Inter-house sports day: results and photos', sample: true },
];

export type EventYear = {
  year: string;
  events: string[];
};

export const studentLife: EventYear[] = [
  {
    year: '2026-27',
    events: [
      'TinkerFest Himalayas',
      'Debate competition',
      'Spell bee',
      'Writing competition',
      'Sports and physical activities',
    ],
  },
  {
    year: '2025-26',
    events: ['Bird watching festival', 'Dadu award', 'Career counselling and motivational talk', 'Chart competition'],
  },
  {
    year: 'Earlier',
    events: ['NCC training', 'Khel Mahakumbh', 'Junior state-level kabaddi', 'Video-making workshop', 'School tour'],
  },
];

export const admissionSteps = [
  {
    title: 'Talk to the office',
    text: 'Call or visit to ask about seats for your child’s class.',
  },
  {
    title: 'Fill in the admission form',
    text: 'Online through the school app, or on paper at the school.',
  },
  {
    title: 'Follow your application',
    text: 'The school app shows where your application has reached.',
  },
];

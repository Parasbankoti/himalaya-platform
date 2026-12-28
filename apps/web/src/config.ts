export const SITE = {
  name: 'Himalaya Inter College',

  // Can be overridden per environment (see .env.example).
  origin: process.env.NEXT_PUBLIC_SITE_ORIGIN ?? 'https://himalayaschool.edu.in',
  basePathname: '/',
  trailingSlash: false,

  title: 'KMSB Himalaya Inter College, Chaukori',
  description: 'A non-profit school in Chaukori, Uttarakhand, educating children of the mountains since 1999.',
} as const;

import type { Metadata } from 'next';

import { buildMetadata } from '~/utils/metadata';

import SchoolHero from '~/components/school/SchoolHero';
import { Admissions, Contact, Notices, Story, StudentLife, Support } from '~/components/school/HomeSections';

export const metadata: Metadata = buildMetadata();

export default function Page() {
  return (
    <>
      <SchoolHero />
      <Notices />
      <Story />
      <StudentLife />
      <Admissions />
      <Support />
      <Contact />
    </>
  );
}

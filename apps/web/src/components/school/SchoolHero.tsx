import { IconMapPin, IconPhone, IconSchool } from '@tabler/icons-react';

import Ridge from '~/components/school/Ridge';
import { school } from '~/shared/data/school.data';

const actionClass =
  'flex min-h-12 items-center gap-3 rounded-lg px-4 py-3 font-medium transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary-600';

const SchoolHero = () => (
  <section className="relative overflow-hidden">
    <div className="mx-auto max-w-6xl px-4 pt-12 pb-6 sm:px-6 md:pt-20">
      <p className="text-lg text-shield-600">{school.place}</p>
      <h1 className="mt-2 max-w-3xl text-5xl leading-[1.05] font-bold text-shield md:text-7xl">{school.tagline}</h1>
      <p lang="hi" className="mt-3 text-xl text-shield-600 md:text-2xl">
        {school.taglineHi}
      </p>
      <p className="mt-6 max-w-xl text-lg leading-relaxed">
        In {school.founded}, this school began with two students in a cowshed. Today {school.students} children learn
        here, up to class 12.
      </p>

      <ul className="mt-8 grid max-w-3xl gap-3 sm:grid-cols-3" aria-label="Quick actions">
        <li>
          <a
            href={`tel:${school.phones[0].tel}`}
            className={`${actionClass} bg-primary-600 text-white hover:bg-primary-700`}
          >
            <IconPhone className="h-5 w-5 shrink-0" aria-hidden="true" />
            Call the office
          </a>
        </li>
        <li>
          <a href="#admissions" className={`${actionClass} border border-shield-200 bg-white hover:border-shield-400`}>
            <IconSchool className="h-5 w-5 shrink-0 text-primary-600" aria-hidden="true" />
            How to apply
          </a>
        </li>
        <li>
          <a
            href={school.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${actionClass} border border-shield-200 bg-white hover:border-shield-400`}
          >
            <IconMapPin className="h-5 w-5 shrink-0 text-primary-600" aria-hidden="true" />
            Get directions
          </a>
        </li>
      </ul>
    </div>

    <figure className="mt-4">
      <Ridge className="block h-28 w-full md:h-44" />
      <figcaption className="mx-auto max-w-6xl px-4 pt-2 text-right text-sm text-shield-500 sm:px-6">
        Panchachuli, as seen from Chaukori
      </figcaption>
    </figure>
  </section>
);

export default SchoolHero;

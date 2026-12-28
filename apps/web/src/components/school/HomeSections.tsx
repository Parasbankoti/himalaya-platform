import { IconBrandGooglePlay, IconMapPin, IconPhone } from '@tabler/icons-react';

import { admissionSteps, notices, school, studentLife } from '~/shared/data/school.data';

const Section = ({
  id,
  title,
  intro,
  tone = 'plain',
  children,
}: {
  id: string;
  title: string;
  intro?: React.ReactNode;
  tone?: 'plain' | 'white' | 'slate';
  children: React.ReactNode;
}) => {
  const toneClass = { plain: '', white: 'bg-white', slate: 'bg-shield text-shield-50' }[tone];
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-20 ${toneClass}`}>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
        <h2
          id={`${id}-title`}
          className={`text-3xl leading-tight font-bold md:text-4xl ${tone === 'slate' ? 'text-white' : 'text-shield'}`}
        >
          {title}
        </h2>
        {intro && (
          <p className={`mt-3 max-w-2xl text-lg ${tone === 'slate' ? 'text-shield-100' : 'text-shield-600'}`}>
            {intro}
          </p>
        )}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
};

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const Notices = () => (
  <Section
    id="notices"
    title="Notices"
    intro="These are examples for now. Staff will post real notices here themselves, from the admin panel."
    tone="white"
  >
    <ol className="divide-y divide-ridge border-y border-ridge">
      {notices.map((n) => (
        <li key={n.title} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
          <time dateTime={n.date} className="text-shield-500 tabular-nums">
            {formatDate(n.date)}
          </time>
          <span className="text-lg font-medium">{n.title}</span>
        </li>
      ))}
    </ol>
  </Section>
);

export const Story = () => (
  <Section id="about" title="From a cowshed to a college">
    <div className="grid gap-10 md:grid-cols-[3fr_2fr]">
      <div className="max-w-prose space-y-4 text-lg leading-relaxed">
        <p>
          The school began in {school.founded} with two students, in a cowshed in the foothills at Chaukori. Today it
          teaches {school.students} children up to class 12.
        </p>
        <p>
          It is run by the {school.society}, a registered non-profit society, with support from the {school.supporter}{' '}
          in {school.supporterPlace}.
        </p>
      </div>
      <dl className="divide-y divide-ridge self-start border-y border-ridge">
        {[
          ['Started', `${school.founded}, with two students`],
          ['Students today', `${school.students}`],
          ['Classes', 'Up to 12, recognised for High School and Intermediate'],
          ['Run by', school.society],
        ].map(([term, detail]) => (
          <div key={term} className="grid grid-cols-[8.5rem_1fr] gap-4 py-3">
            <dt className="text-shield-500">{term}</dt>
            <dd className="font-medium">{detail}</dd>
          </div>
        ))}
      </dl>
    </div>
  </Section>
);

export const StudentLife = () => (
  <Section
    id="student-life"
    title="School life"
    intro="Competitions, sport, workshops and festivals through the year. Photos will go here once we take new ones."
    tone="white"
  >
    <div className="grid gap-8 md:grid-cols-3">
      {studentLife.map(({ year, events }) => (
        <div key={year}>
          <h3 className="border-b-2 border-ribbon pb-2 text-xl font-bold text-shield">{year}</h3>
          <ul className="mt-3 space-y-2">
            {events.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </Section>
);

export const Admissions = () => (
  <Section
    id="admissions"
    title="How to apply"
    intro="Fees, dates and the documents to bring will be listed here once the school confirms them. Until then, the office can tell you."
  >
    <ol className="grid gap-6 md:grid-cols-3">
      {admissionSteps.map((step, i) => (
        <li key={step.title} className="flex gap-4">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-600 font-display text-lg font-bold text-white"
          >
            {i + 1}
          </span>
          <div>
            <h3 className="text-xl font-bold text-shield">{step.title}</h3>
            <p className="mt-1">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
    <div className="mt-10 flex flex-wrap gap-3">
      <a
        href={`tel:${school.phones[0].tel}`}
        className="flex min-h-12 items-center gap-2 rounded-lg bg-primary-600 px-5 py-3 font-medium text-white hover:bg-primary-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
      >
        <IconPhone className="h-5 w-5" aria-hidden="true" />
        Call {school.phones[0].display}
      </a>
      <a
        href={school.appUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-12 items-center gap-2 rounded-lg border border-shield-200 bg-white px-5 py-3 font-medium hover:border-shield-400 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
      >
        <IconBrandGooglePlay className="h-5 w-5 text-primary-600" aria-hidden="true" />
        Get the school app
      </a>
    </div>
  </Section>
);

export const Support = () => (
  <Section
    id="support"
    title="Help a child in the mountains"
    intro="The school is a non-profit. Donations keep it running and help it grow."
    tone="slate"
  >
    <div className="grid gap-8 md:grid-cols-2">
      <div className="border-l-4 border-ribbon pl-5">
        <h3 className="text-xl font-bold text-white">From India</h3>
        <p className="mt-2 text-shield-100">
          Give directly to the {school.society}. Call the office and we will share the details.
        </p>
      </div>
      <div className="border-l-4 border-ribbon pl-5">
        <h3 className="text-xl font-bold text-white">From abroad</h3>
        <p className="mt-2 text-shield-100">
          Give through the {school.supporter} in {school.supporterPlace}, which supports the school.
        </p>
      </div>
    </div>
  </Section>
);

export const Contact = () => (
  <Section id="contact" title="Visit or call us">
    <div className="grid gap-8 md:grid-cols-3">
      <div>
        <h3 className="flex items-center gap-2 text-lg font-bold text-shield">
          <IconMapPin className="h-5 w-5 text-primary-600" aria-hidden="true" />
          Address
        </h3>
        <address className="mt-2 not-italic">
          {school.fullName}
          {school.address.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </address>
        <a
          href={school.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block font-medium text-primary-600 underline underline-offset-4 hover:text-primary-800"
        >
          Open in Google Maps
        </a>
      </div>
      <div>
        <h3 className="flex items-center gap-2 text-lg font-bold text-shield">
          <IconPhone className="h-5 w-5 text-primary-600" aria-hidden="true" />
          Phone
        </h3>
        <ul className="mt-2 space-y-1">
          {school.phones.map((p) => (
            <li key={p.tel}>
              <a
                href={`tel:${p.tel}`}
                className="text-lg font-medium text-primary-600 underline underline-offset-4 hover:text-primary-800"
              >
                {p.display}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="text-lg font-bold text-shield">Office hours</h3>
        <p className="mt-2">To be confirmed with the school.</p>
      </div>
    </div>
  </Section>
);

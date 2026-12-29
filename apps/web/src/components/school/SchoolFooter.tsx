import Image from 'next/image';
import { IconBrandGooglePlay, IconBrandYoutube } from '@tabler/icons-react';

import { school } from '~/shared/data/school.data';

const SchoolFooter = () => (
  <footer className="border-t border-ridge bg-white">
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
      <div className="flex gap-4">
        <Image src="/media/brand/logo.png" alt="" width={53} height={60} className="h-15 w-auto shrink-0" />
        <div>
          <p className="font-display text-lg font-bold text-shield">{school.fullName}</p>
          <p className="text-shield-600">
            {school.address.join(', ')}
            <br />
            Run by {school.society}, a registered non-profit society.
          </p>
        </div>
      </div>
      <div>
        <p className="font-medium text-shield">Call</p>
        <ul className="mt-1 space-y-1">
          {school.phones.map((p) => (
            <li key={p.tel}>
              <a href={`tel:${p.tel}`} className="text-primary-600 hover:underline">
                {p.display}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="font-medium text-shield">Follow</p>
        <ul className="mt-1 space-y-1">
          <li>
            <a
              href={school.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-primary-600 hover:underline"
            >
              <IconBrandYoutube className="h-5 w-5" aria-hidden="true" />
              YouTube
            </a>
          </li>
          <li>
            <a
              href={school.appUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-primary-600 hover:underline"
            >
              <IconBrandGooglePlay className="h-5 w-5" aria-hidden="true" />
              School app
            </a>
          </li>
        </ul>
      </div>
    </div>
    <p className="mx-auto max-w-6xl px-4 pb-8 text-sm text-shield-500 sm:px-6">
      © {new Date().getFullYear()} {school.fullName}, {school.place}
    </p>
  </footer>
);

export default SchoolFooter;

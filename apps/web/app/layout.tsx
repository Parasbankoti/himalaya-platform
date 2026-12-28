import { Metadata, Viewport } from 'next';

import { SITE } from '~/config';

import JsonLd from '~/components/common/JsonLd';
import Providers from '~/components/atoms/Providers';
import Header from '~/components/widgets/Header';
import SchoolFooter from '~/components/school/SchoolFooter';

import { Baloo_2 as HeadingFont, Mukta as BodyFont } from 'next/font/google';
import '~/assets/styles/base.css';

const headingFont = HeadingFont({ subsets: ['latin', 'devanagari'], variable: '--font-heading', display: 'swap' });
const bodyFont = BodyFont({
  subsets: ['latin', 'devanagari'],
  weight: ['400', '500', '700'],
  variable: '--font-body',
  display: 'swap',
});

export interface LayoutProps {
  children: React.ReactNode;
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  // Sin metadataBase, cualquier URL relativa de OG o canonical no resuelve.
  metadataBase: new URL(SITE.origin),
  title: {
    template: `%s — ${SITE.name}`,
    default: SITE.title,
  },
  description: SITE.description,
};

export default function RootLayout({ children }: LayoutProps) {
  return (
    <html
      lang="en-IN"
      className={`motion-safe:scroll-smooth 2xl:text-[24px] ${headingFont.variable} ${bodyFont.variable} font-sans`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="bg-snow text-shield antialiased dark:bg-slate-900 dark:text-slate-300">
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Organization',
                '@id': `${SITE.origin}/#organization`,
                name: SITE.name,
                url: SITE.origin,
              },
              {
                '@type': 'WebSite',
                '@id': `${SITE.origin}/#website`,
                name: SITE.name,
                description: SITE.description,
                url: SITE.origin,
                publisher: { '@id': `${SITE.origin}/#organization` },
              },
            ],
          }}
        />
        <Providers>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-gray-900 focus:shadow-lg dark:focus:bg-slate-800 dark:focus:text-white"
          >
            Skip to content
          </a>
          <Header />
          <main id="main">{children}</main>
          <SchoolFooter />
        </Providers>
      </body>
    </html>
  );
}

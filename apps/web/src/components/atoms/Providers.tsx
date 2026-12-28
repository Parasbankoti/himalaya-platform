'use client';

import { ThemeProvider } from 'next-themes';

export interface ProvidersProps {
  children: React.ReactNode;
}

// Light only until a dark palette is designed.
const Providers = ({ children }: ProvidersProps) => (
  <ThemeProvider attribute="class" forcedTheme="light" disableTransitionOnChange>
    {children}
  </ThemeProvider>
);

export default Providers;

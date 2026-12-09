import React from 'react';
import type { Metadata, Viewport } from 'next';
import { ThemeToggle } from '@elverse/shared-ui';
import './globals.css';
import { PwaClient } from '@elverse/pwa';

export const metadata: Metadata = {
  title: {
    default: 'EL VERSE | Career paths for learners and builders',
    template: '%s | EL VERSE',
  },
  description:
    'Choose a starting point across five connected communities for learning, building, work, and connection.',
  openGraph: {
    title: 'EL VERSE | Career paths for learners and builders',
    description:
      'Choose a starting point across five connected communities for learning, building, work, and connection.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EL VERSE | Career paths for learners and builders',
    description:
      'Choose a starting point across five connected communities for learning, building, work, and connection.',
  },
  other: {
    'page-type': 'software',
    'site-kind': 'software',
  },
  icons: {
    icon: '/favicon.svg',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f7f7f5',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-type="software" data-radius="soft" data-buttons="solid" data-motion="on">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <ThemeToggle />
              <PwaClient appName="EL VERSE Onboarding" installDisabled={false} />
      </body>
    </html>
  );
}

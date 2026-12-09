import React from 'react';
import { ThemeToggle } from '@elverse/shared-ui';
import './globals.css';
import { PwaClient } from '@elverse/pwa';

export const metadata = {
  title: 'EL CODERS — Product engineering for ambitious teams',
  description: 'From whiteboard to worldwide. Product engineering for startups and ambitious teams.',
  icons: {
    icon: '/assets/elcoders-logo.png',
    shortcut: '/assets/elcoders-logo.png',
    apple: '/assets/elcoders-logo.png',
  },
  openGraph: {
    title: 'EL CODERS — Product engineering for ambitious teams',
    description: 'From whiteboard to worldwide. Product engineering for startups and ambitious teams.',
    images: ['/assets/elcoders-og.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-arm="elcoders">
      <head>
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta name="theme-color" content="#0066FF" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="apple-touch-icon" href="/icons/pwa-192.png" />
        <link rel="apple-touch-startup-image" href="/icons/pwa-512.png" />
      </head>
      <body>
        {children}
        <ThemeToggle />
              <PwaClient appName="EL CODERS" installDisabled={false} />
      </body>
    </html>
  );
}

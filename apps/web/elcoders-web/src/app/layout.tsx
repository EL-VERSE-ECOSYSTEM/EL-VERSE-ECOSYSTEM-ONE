import React from 'react';
import { ThemeToggle } from '@elverse/shared-ui';
import './globals.css';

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
      <body>
        {children}
        <ThemeToggle />
      </body>
    </html>
  );
}

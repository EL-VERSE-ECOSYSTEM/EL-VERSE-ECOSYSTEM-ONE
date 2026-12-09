import React from 'react';
import { ThemeToggle } from '@elverse/shared-ui';
import './globals.css';
import { PwaClient } from '@elverse/pwa';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-arm="elspace">
      <head>
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta name="theme-color" content="#10B981" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="apple-touch-icon" href="/icons/pwa-192.png" />
        <link rel="apple-touch-startup-image" href="/icons/pwa-512.png" />
      </head>
      <body>
        {children}
        <ThemeToggle />
              <PwaClient appName="EL SPACE" installDisabled={false} />
      </body>
    </html>
  );
}

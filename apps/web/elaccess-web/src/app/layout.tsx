import type { Metadata } from 'next';
import './globals.css';
import { PwaClient } from '@elverse/pwa';

export const metadata: Metadata = {
  title: 'EL ACCESS | Your first real tech job starts here',
  description: 'Internships with real companies, real mentorship and real proof of what you can do.',
  applicationName: 'EL ACCESS',
  icons: { icon: '/assets/elaccess-logo.jpeg' },
  openGraph: { title: 'EL ACCESS | Early career tech', description: 'A fair start in tech, with verified companies and real experience.', type: 'website' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta name="theme-color" content="#F97316" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="apple-touch-icon" href="/icons/pwa-192.png" />
        <link rel="apple-touch-startup-image" href="/icons/pwa-512.png" />
      </head><body>{children}        <PwaClient appName="EL ACCESS" installDisabled={false} />
      </body></html>;
}

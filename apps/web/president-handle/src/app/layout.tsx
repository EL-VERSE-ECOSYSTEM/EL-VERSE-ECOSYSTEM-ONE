import type { Metadata } from 'next';
import './globals.css';
import { PwaClient } from '@elverse/pwa';

export const metadata: Metadata = { title: 'President Handle | EL VERSE', description: 'EL VERSE ecosystem command center.', applicationName: 'President Handle' };
export const dynamic = 'force-dynamic';
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-arm="president"><head><link rel="manifest" href="/manifest.webmanifest"/><meta name="theme-color" content="#F59E0B"/><meta name="apple-mobile-web-app-capable" content="yes"/><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"/><link rel="apple-touch-icon" href="/icons/pwa-192.png"/><link rel="apple-touch-startup-image" href="/icons/pwa-512.png"/></head><body>{children}<PwaClient appName="President Handle" installDisabled/></body></html>;
}

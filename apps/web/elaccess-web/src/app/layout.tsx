import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'EL ACCESS | Your first real tech job starts here',
  description: 'Internships with real companies, real mentorship and real proof of what you can do.',
  applicationName: 'EL ACCESS',
  icons: { icon: '/assets/elaccess-logo.jpeg' },
  openGraph: { title: 'EL ACCESS | Early career tech', description: 'A fair start in tech, with verified companies and real experience.', type: 'website' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}

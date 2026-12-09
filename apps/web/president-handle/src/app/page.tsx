import PresidentConsole from './PresidentConsole';

// Keep authenticated command data and login forms out of static HTML/caches.
export const dynamic = 'force-dynamic';

export default function PresidentPage() {
  return <PresidentConsole />;
}

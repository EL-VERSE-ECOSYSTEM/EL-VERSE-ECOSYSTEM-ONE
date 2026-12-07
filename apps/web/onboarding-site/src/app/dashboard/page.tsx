import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@elverse/shared-supabase/server';
import { DashboardWorkspace } from '../../components/DashboardWorkspace';
import { isArmSlug } from '../../lib/arms';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Your starting point' };
export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return (
      <main className="dashboard-shell">
        <section className="configuration-notice" role="alert">
          <h1>Account access is not configured</h1>
          <p>Set the Supabase project URL and publishable key before using the member dashboard.</p>
          <Link className="button" href="/">Return to EL VERSE</Link>
        </section>
      </main>
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    redirect('/sign-in');
  }

  const fullName = user.user_metadata?.full_name;
  const selectedArm = user.user_metadata?.selected_arm;

  return (
    <DashboardWorkspace
      email={user.email ?? ''}
      fullName={typeof fullName === 'string' ? fullName : ''}
      initialArm={isArmSlug(selectedArm) ? selectedArm : 'elites'}
    />
  );
}

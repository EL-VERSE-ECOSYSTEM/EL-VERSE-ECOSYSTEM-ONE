import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@elverse/shared-supabase/server';
import { DashboardWorkspace } from '../../components/DashboardWorkspace';
import { isArmSlug } from '../../lib/arms';

export const metadata: Metadata = { title: 'Your starting point' };
export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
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

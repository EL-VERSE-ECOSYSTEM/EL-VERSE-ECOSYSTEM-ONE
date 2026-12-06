import type { Metadata } from 'next';
import { AuthPage } from '../../components/AuthPage';
import { isArmSlug } from '../../lib/arms';

export const metadata: Metadata = { title: 'Create an account' };

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ arm?: string | string[] }>;
}) {
  const params = await searchParams;
  const arm = Array.isArray(params.arm) ? params.arm[0] : params.arm;

  return <AuthPage initialArm={isArmSlug(arm) ? arm : undefined} mode="sign-up" />;
}

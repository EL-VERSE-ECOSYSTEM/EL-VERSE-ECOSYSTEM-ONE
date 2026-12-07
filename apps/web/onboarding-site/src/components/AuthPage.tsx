import Link from 'next/link';
import type { ReactNode } from 'react';
import { AuthForm, type AuthMode } from './AuthForm';
import type { ArmSlug } from '../lib/arms';

const pageCopy: Record<AuthMode, { title: string; intro: string; sideTitle: string; sideCopy: string }> = {
  'sign-in': {
    title: 'Sign in to EL VERSE',
    intro: 'Use the email address linked to your account.',
    sideTitle: 'Pick up where you left off.',
    sideCopy: 'Your account connects learning, software projects, career opportunities, and community.',
  },
  'sign-up': {
    title: 'Create your account',
    intro: 'Choose a starting point. You can move between communities later.',
    sideTitle: 'Start with one next step.',
    sideCopy: 'One account gives you a place to learn, build, find work, and meet other people.',
  },
  'forgot-password': {
    title: 'Reset your password',
    intro: 'Enter your account email and we will send a reset link if it is eligible.',
    sideTitle: 'Get back into your account.',
    sideCopy: 'Password reset links are sent by email. For account safety, the response does not reveal whether an address is registered.',
  },
  'reset-password': {
    title: 'Choose a new password',
    intro: 'Set a password you have not used for this account before.',
    sideTitle: 'Finish resetting access.',
    sideCopy: 'After you save the new password, sign in with it to continue.',
  },
};

export function AuthPage({ mode, initialArm }: { mode: AuthMode; initialArm?: ArmSlug }) {
  const copy = pageCopy[mode];

  return (
    <main className="auth-shell">
      <a className="skip-link" href="#auth-title">Skip to sign-in form</a>
      <aside className="auth-aside">
        <Link className="wordmark" href="/" aria-label="EL VERSE home">
          <span className="wordmark-symbol" aria-hidden="true">E</span>
          <span>EL VERSE</span>
        </Link>
        <div className="auth-aside-copy">
          <p className="eyebrow">Career ecosystem</p>
          <h1>{copy.sideTitle}</h1>
          <p>{copy.sideCopy}</p>
        </div>
        <Link className="auth-aside-foot" href="/">Back to EL VERSE</Link>
      </aside>

      <section className="auth-main" aria-labelledby="auth-title">
        <div className="auth-card">
          <h2 id="auth-title">{copy.title}</h2>
          <p className="auth-intro">{copy.intro}</p>
          <AuthForm initialArm={initialArm} mode={mode} />
          <p className="auth-switch">{switchContent[mode]}</p>
        </div>
      </section>
    </main>
  );
}

const switchContent: Record<AuthMode, ReactNode> = {
  'sign-in': <>New to EL VERSE? <Link href="/sign-up">Create an account</Link><br /><Link href="/forgot-password">Reset your password</Link></>,
  'sign-up': <>Already have an account? <Link href="/sign-in">Sign in</Link></>,
  'forgot-password': <>Remembered your password? <Link href="/sign-in">Sign in</Link></>,
  'reset-password': <>Need a fresh link? <Link href="/forgot-password">Request a reset link</Link></>,
};

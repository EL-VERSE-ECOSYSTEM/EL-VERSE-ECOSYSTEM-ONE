'use client';

import { createSupabaseBrowserClient } from '@elverse/shared-supabase/client';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { arms, isArmSlug, type ArmSlug } from '../lib/arms';

export type AuthMode = 'sign-in' | 'sign-up' | 'forgot-password' | 'reset-password';

const passwordPattern = '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z\\d]).{8,}$';

export function AuthForm({ mode, initialArm }: { mode: AuthMode; initialArm?: ArmSlug }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [arm, setArm] = useState<ArmSlug>(initialArm ?? 'elites');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('');
    setError('');
    setIsSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();

      if (mode === 'sign-in') {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) {
          setError('We could not sign you in with those details.');
          return;
        }
        router.replace('/dashboard');
        router.refresh();
        return;
      }

      if (mode === 'sign-up') {
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name.trim(), selected_arm: arm },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
          },
        });
        if (authError) {
          setError('We could not create the account. Check the details and try again.');
          return;
        }
        if (data.session) {
          router.replace('/dashboard');
          router.refresh();
          return;
        }
        setStatus('If this email can be registered, a confirmation link is on its way.');
        return;
      }

      if (mode === 'forgot-password') {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        });
        if (authError) {
          setError('We could not send a reset link. Check your connection and try again.');
          return;
        }
        setStatus('If an account uses this email, a password reset link is on its way.');
        return;
      }

      const { error: authError } = await supabase.auth.updateUser({ password });
      if (authError) {
        setError('We could not update the password. Open a fresh reset link and try again.');
        return;
      }
      router.replace('/sign-in');
      router.refresh();
    } catch (caughtError) {
      if (caughtError instanceof Error && caughtError.message.includes('Missing Supabase')) {
        setError('Account access is not configured yet. Contact the platform team.');
      } else {
        setError('The request could not be completed. Check your connection and try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const needsEmail = mode !== 'reset-password';
  const needsPassword = mode === 'sign-in' || mode === 'sign-up' || mode === 'reset-password';

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      {mode === 'sign-up' && (
        <>
          <div className="field-group">
            <label htmlFor="full-name">Full name</label>
            <input
              autoComplete="name"
              id="full-name"
              maxLength={100}
              onChange={(event) => setName(event.target.value)}
              required
              value={name}
            />
          </div>
          <div className="field-group">
            <label htmlFor="starting-point">Starting point</label>
            <select
              autoComplete="off"
              id="starting-point"
              onChange={(event) => {
                if (isArmSlug(event.target.value)) setArm(event.target.value);
              }}
              value={arm}
            >
              {arms.map((item) => (
                <option key={item.slug} value={item.slug}>{item.name}</option>
              ))}
            </select>
          </div>
        </>
      )}

      {needsEmail && (
        <div className="field-group">
          <label htmlFor="email">Email address</label>
          <input
            autoComplete="email"
            id="email"
            maxLength={254}
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />
        </div>
      )}

      {needsPassword && (
        <div className="field-group">
          <label htmlFor="password">{mode === 'reset-password' ? 'New password' : 'Password'}</label>
          <input
            autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
            id="password"
            minLength={8}
            onChange={(event) => setPassword(event.target.value)}
            pattern={mode === 'sign-in' ? undefined : passwordPattern}
            required
            type="password"
            value={password}
          />
          {(mode === 'sign-up' || mode === 'reset-password') && (
            <p className="field-hint">Use at least 8 characters with upper- and lowercase letters, a number, and a symbol.</p>
          )}
        </div>
      )}

      {error && <p className="form-message" role="alert">{error}</p>}
      {status && <p className="form-message success" role="status">{status}</p>}

      <button className="button auth-submit" disabled={isSubmitting} type="submit">
        {isSubmitting ? 'Working…' : submitLabels[mode]}
      </button>
    </form>
  );
}

const submitLabels: Record<AuthMode, string> = {
  'sign-in': 'Sign in',
  'sign-up': 'Create an account',
  'forgot-password': 'Send a reset link',
  'reset-password': 'Save the new password',
};

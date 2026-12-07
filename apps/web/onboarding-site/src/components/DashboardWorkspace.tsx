'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { createSupabaseBrowserClient } from '@elverse/shared-supabase/client';
import { arms, type ArmSlug } from '../lib/arms';

export function DashboardWorkspace({
  email,
  fullName,
  initialArm,
}: {
  email: string;
  fullName: string;
  initialArm: ArmSlug;
}) {
  const router = useRouter();
  const [selectedArm, setSelectedArm] = useState(initialArm);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [question, setQuestion] = useState('');
  const [recommendation, setRecommendation] = useState('');
  const [guideError, setGuideError] = useState('');
  const [isAsking, setIsAsking] = useState(false);

  async function chooseArm(arm: ArmSlug) {
    setSaveMessage('');
    setSaveError('');
    setIsSaving(true);
    try {
      const { error } = await createSupabaseBrowserClient().auth.updateUser({
        data: { selected_arm: arm },
      });
      if (error) {
        setSaveError('Your starting point could not be saved. Try again.');
        return;
      }
      setSelectedArm(arm);
      setSaveMessage('Starting point saved.');
    } catch {
      setSaveError('Account access is unavailable. Check your connection and try again.');
    } finally {
      setIsSaving(false);
    }
  }

  async function askGuide(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGuideError('');
    setRecommendation('');
    setIsAsking(true);
    try {
      const response = await fetch('/api/onboarding-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question, arm: selectedArm }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        setGuideError(readGuideError(result, response.status));
        return;
      }
      if (!isGuideResponse(result)) {
        setGuideError('The guide returned an unreadable response. Try again.');
        return;
      }
      setRecommendation(result.recommendation);
    } catch {
      setGuideError('The guide is unavailable. Check your connection and try again.');
    } finally {
      setIsAsking(false);
    }
  }

  async function signOut() {
    try {
      const { error } = await createSupabaseBrowserClient().auth.signOut();
      if (error) {
        setSaveError('You could not be signed out. Try again.');
        return;
      }
      router.replace('/');
      router.refresh();
    } catch {
      setSaveError('Account access is unavailable. Check your connection and try again.');
    }
  }

  const currentArm = arms.find((arm) => arm.slug === selectedArm) ?? arms[0];
  const greetingName = fullName.trim().split(/\s+/)[0] || 'there';

  return (
    <main className="dashboard-shell">
      <a className="skip-link" href="#starting-point-title">Skip to your starting point</a>
      <header className="dashboard-header">
        <Link className="wordmark" href="/" aria-label="EL VERSE home">
          <span className="wordmark-symbol" aria-hidden="true">E</span>
          <span>EL VERSE</span>
        </Link>
        <div className="dashboard-account">
          <span>{email}</span>
          <button className="text-button" onClick={signOut} type="button">Sign out</button>
        </div>
      </header>

      <section className="dashboard-heading">
        <p className="eyebrow">Your account</p>
        <h1>Welcome, {greetingName}.</h1>
        <p>Choose the community that fits your next step. You can change it at any time.</p>
      </section>

      <div className="dashboard-content">
        <section className="dashboard-arms" aria-labelledby="starting-point-title">
          <h2 id="starting-point-title">Your starting point</h2>
          <p>Currently selected: <strong>{currentArm.name}</strong></p>
          <div className="dashboard-arm-list">
            {arms.map((arm) => (
              <button
                aria-pressed={selectedArm === arm.slug}
                className={`dashboard-arm${selectedArm === arm.slug ? ' is-selected' : ''}`}
                disabled={isSaving}
                key={arm.slug}
                onClick={() => void chooseArm(arm.slug)}
                type="button"
              >
                <Image src={arm.logo} alt="" width={40} height={40} />
                <span className="dashboard-arm-copy">
                  <strong>{arm.name}: {arm.title}</strong>
                  <span>{arm.detail}</span>
                </span>
                <span aria-hidden="true">{selectedArm === arm.slug ? 'Selected' : 'Select'}</span>
              </button>
            ))}
          </div>
          {saveError && <p className="assistant-error" role="alert">{saveError}</p>}
          {saveMessage && <p className="form-message success" role="status">{saveMessage}</p>}
        </section>

        <section className="assistant-panel" aria-labelledby="guide-title">
          <h2 id="guide-title">Ask the EL VERSE guide</h2>
          <p className="assistant-intro">
            Describe a goal and get a starting suggestion for {currentArm.name}. The guide cannot
            enroll you or take actions on your account.
          </p>
          <div className="suggestion-list" aria-label="Suggested questions">
            {[
              'I want to learn software development.',
              'I want to build a project with other people.',
              'I am looking for practical work experience.',
            ].map((suggestion) => (
              <button
                className="suggestion-button"
                key={suggestion}
                onClick={() => setQuestion(suggestion)}
                type="button"
              >
                {suggestion}
              </button>
            ))}
          </div>
          <form className="assistant-form" onSubmit={askGuide}>
            <label className="visually-hidden" htmlFor="guide-question">Your goal</label>
            <textarea
              id="guide-question"
              maxLength={1000}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="What would you like to work toward?"
              required
              value={question}
            />
            <button className="button" disabled={isAsking || question.trim().length < 3} type="submit">
              {isAsking ? 'Getting a recommendation…' : 'Get a pathway recommendation'}
            </button>
          </form>
          {guideError && <p className="assistant-error" role="alert">{guideError}</p>}
          {recommendation && (
            <p className="assistant-reply" role="status" aria-live="polite">{recommendation}</p>
          )}
        </section>
      </div>
    </main>
  );
}

function isGuideResponse(value: unknown): value is { recommendation: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'recommendation' in value &&
    typeof value.recommendation === 'string'
  );
}

function readGuideError(value: unknown, status: number): string {
  if (typeof value === 'object' && value !== null && 'error' in value && typeof value.error === 'string') {
    return value.error;
  }
  return status === 401
    ? 'Your session has ended. Sign in again to use the guide.'
    : 'The guide could not answer right now. Try again later.';
}

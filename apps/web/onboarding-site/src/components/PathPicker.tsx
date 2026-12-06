'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { arms } from '../lib/arms';

export function PathPicker() {
  const [selectedArm, setSelectedArm] = useState<(typeof arms)[number]['slug']>('elites');
  const selected = arms.find((arm) => arm.slug === selectedArm) ?? arms[0];

  return (
    <div className="pathway-panel">
      <div className="pathway-heading">
        <div>
          <p className="panel-overline">Five connected communities</p>
          <h2 id="pathway-heading">Choose a starting point</h2>
        </div>
        <span className="pathway-count" aria-hidden="true">05</span>
      </div>
      <div className="pathway-list" role="group" aria-labelledby="pathway-heading">
        {arms.map((arm) => (
          <button
            className={`pathway-item${selectedArm === arm.slug ? ' is-selected' : ''}`}
            key={arm.slug}
            type="button"
            aria-pressed={selectedArm === arm.slug}
            onClick={() => setSelectedArm(arm.slug)}
          >
            <Image className="pathway-logo" src={arm.logo} alt="" width={40} height={40} />
            <span className="pathway-copy">
              <span className="pathway-title">{arm.title}</span>
              <span className="pathway-arm">{arm.name}</span>
            </span>
            <span className="pathway-indicator" aria-hidden="true">
              {selectedArm === arm.slug ? 'Selected' : 'Choose'}
            </span>
          </button>
        ))}
      </div>
      <div className="pathway-footer">
        <p aria-live="polite">Start with {selected.name}.</p>
        <Link className="button" href={`/sign-up?arm=${selected.slug}`}>
          Create an account
        </Link>
      </div>
    </div>
  );
}

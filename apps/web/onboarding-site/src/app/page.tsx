import Link from 'next/link';

const arms = [
  { name: 'ELITES', title: 'Learn with direction', detail: 'Build your skills with mentors and guided paths.', color: 'violet' },
  { name: 'ELCODERS', title: 'Make useful things', detail: 'Turn ideas into software with a community of builders.', color: 'blue' },
  { name: 'EL SPACE', title: 'Find your next project', detail: 'Meet independent talent and teams ready to work.', color: 'green' },
  { name: 'EL ACCESS', title: 'Start your career', detail: 'Find internships, practical experience, and support.', color: 'orange' },
  { name: 'NEXEL', title: 'Connect and share', detail: 'Join conversations with people shaping what comes next.', color: 'pink' },
];

export default function HomePage() {
  return (
    <main className="site-shell">
      <header className="site-header">
        <Link className="wordmark" href="/" aria-label="EL VERSE home">
          <span className="wordmark-symbol" aria-hidden="true">E</span>
          <span>EL VERSE</span>
        </Link>
        <nav className="header-nav" aria-label="Main navigation">
          <a href="#ecosystem">Explore the ecosystem</a>
          <Link className="text-link" href="/sign-in">Sign in</Link>
          <Link className="button button-small" href="/sign-up">Create an account</Link>
        </nav>
      </header>

      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow"><span className="status-dot" /> One home for your next move</p>
          <h1>Make room for<br />what comes next.</h1>
          <p className="hero-description">
            Learn a new skill, build something real, find work, or meet your people.
            EL VERSE brings the next step closer.
          </p>
          <div className="hero-actions">
            <Link className="button" href="/sign-up">Create your account</Link>
            <Link className="button button-quiet" href="#ecosystem">Explore the ecosystem</Link>
          </div>
          <p className="hero-footnote">One account connects you to five places to grow.</p>
        </div>

        <aside className="pathway-panel" aria-labelledby="pathway-heading">
          <div className="pathway-heading">
            <div>
              <p className="panel-overline">Find your starting point</p>
              <h2 id="pathway-heading">What are you here to do?</h2>
            </div>
            <span className="pathway-count" aria-label="Five destinations">05</span>
          </div>
          <ul className="pathway-list">
            {arms.map((arm, index) => (
              <li key={arm.name}>
                <a className="pathway-item" href="#ecosystem">
                  <span className={`pathway-mark mark-${arm.color}`} aria-hidden="true">{arm.name.slice(0, 1)}</span>
                  <span className="pathway-copy">
                    <span className="pathway-title">{arm.title}</span>
                    <span className="pathway-arm">{arm.name}</span>
                  </span>
                  <span className="pathway-index">0{index + 1}</span>
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </section>

      <section className="ecosystem-section" id="ecosystem">
        <div className="section-intro">
          <p className="eyebrow">Five connected communities</p>
          <h2>One place to keep moving.</h2>
          <p>Start where you are. Find the people and tools to take your next step.</p>
        </div>
        <div className="arm-grid">
          {arms.map((arm) => (
            <article className="arm-card" key={arm.name}>
              <span className={`arm-card-mark mark-${arm.color}`} aria-hidden="true">{arm.name.slice(0, 1)}</span>
              <p className="arm-name">{arm.name}</p>
              <h3>{arm.title}</h3>
              <p className="arm-detail">{arm.detail}</p>
              <Link className="arm-link" href="/sign-up">Get started <span aria-hidden="true">↗</span></Link>
            </article>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <span>EL VERSE ECOSYSTEM</span>
        <span>Learn. Build. Connect.</span>
        <Link href="/sign-in">Already a member? Sign in</Link>
      </footer>
    </main>
  );
}

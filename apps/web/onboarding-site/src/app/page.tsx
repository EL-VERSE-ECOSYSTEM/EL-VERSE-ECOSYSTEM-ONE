import Image from 'next/image';
import Link from 'next/link';
import { PathPicker } from '../components/PathPicker';
import { arms } from '../lib/arms';

export default function HomePage() {
  return (
    <main className="site-shell" id="top">
      <a className="skip-link" href="#communities">Skip to communities</a>
      <header className="site-header">
        <Link className="wordmark" href="/" aria-label="EL VERSE home">
          <span className="wordmark-symbol" aria-hidden="true">E</span>
          <span>EL VERSE</span>
        </Link>
        <nav className="header-nav" aria-label="Main navigation">
          <Link href="#communities">Communities</Link>
          <Link className="text-link" href="/sign-in">Sign in</Link>
          <Link className="button button-small" href="/sign-up">Create an account</Link>
        </nav>
      </header>

      <section className="hero-section" data-enter>
        <div className="hero-copy">
          <p className="eyebrow">EL VERSE career ecosystem</p>
          <h1>Career paths for learners and builders</h1>
          <p className="hero-description">
            Learn a skill, build software, find work, or meet your people. Choose one community
            to start; your EL VERSE account connects them.
          </p>
          <p className="hero-fact">Five connected communities. One account.</p>
          <div className="hero-actions">
            <Link className="button button-quiet" href="#communities">See the communities</Link>
          </div>
        </div>
        <PathPicker />
      </section>

      <section className="ecosystem-section" id="communities">
        <div className="section-intro">
          <p className="eyebrow">Five places to take your next step</p>
          <h2>Choose the work in front of you.</h2>
          <p>Your starting point can change as your goals change.</p>
        </div>
        <div className="arm-grid">
          {arms.map((arm) => (
            <article className="arm-card" key={arm.slug}>
              <Image className="arm-card-logo" src={arm.logo} alt={`${arm.name} logo`} width={48} height={48} />
              <p className="arm-name">{arm.name}</p>
              <h3>{arm.title}</h3>
              <p className="arm-detail">{arm.detail}</p>
              <Link className="arm-link" href={`/sign-up?arm=${arm.slug}`}>
                Start with {arm.name}
              </Link>
            </article>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <span>EL VERSE ECOSYSTEM</span>
        <span>Five connected communities</span>
        <Link href="/sign-in">Already a member? Sign in</Link>
      </footer>
    </main>
  );
}

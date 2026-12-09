import Link from 'next/link';

const steps = [
  ['01', 'Create your profile', 'Tell us what you want to learn and where you are in your journey.'],
  ['02', 'Verify your documents', 'Submit education and skills evidence. A review team checks every application.'],
  ['03', 'Apply with confidence', 'Find a role that fits your skills, location and availability.'],
  ['04', 'Learn on the job', 'Work with a company mentor, complete real tasks and build proof of experience.'],
];

const opportunities = [
  ['For interns', 'Your first real tech job starts here.', 'Find an internship, get feedback from a working mentor and build experience you can show.', '/register?type=intern', 'Create an intern profile'],
  ['For companies', 'Meet people ready to grow.', 'Post an internship and review applicants whose identity and documents have been checked.', '/register?type=company', 'Hire an intern'],
];

export default function ElaccessHomePage() {
  return (
    <main data-arm="elaccess">
      <header className="ea-nav-wrap">
        <nav className="ea-nav" aria-label="Main navigation">
          <Link className="ea-brand" href="/" aria-label="EL ACCESS home">
            <img src="/assets/elaccess-logo.jpeg" alt="" />
            <span>EL <b>ACCESS</b><small>EARLY CAREER TECH</small></span>
          </Link>
          <div className="ea-nav-links"><Link href="/internships">Internships</Link><Link href="/companies">Companies</Link><a href="#how">How it works</a><a href="#documents">Documents</a></div>
          <div className="ea-nav-actions"><Link className="ea-login" href="/login">Log in</Link><Link className="ea-button ea-button-small" href="/register">Get started <span aria-hidden="true">↗</span></Link></div>
        </nav>
      </header>

      <section className="ea-hero">
        <div className="ea-hero-glow" aria-hidden="true" />
        <div className="ea-container ea-hero-grid">
          <div className="ea-hero-copy">
            <p className="ea-eyebrow"><span />A fair start in tech</p>
            <h1>Your first real<br /><em>tech job</em> starts here.</h1>
            <p className="ea-lead">Internships with real companies. Real mentorship. Real proof of what you can do.</p>
            <div className="ea-actions"><Link className="ea-button" href="/internships">Browse internships <span aria-hidden="true">↗</span></Link><Link className="ea-button ea-button-outline" href="/register?type=company">Post an internship</Link></div>
            <div className="ea-proof"><span className="ea-proof-stars" aria-label="Verified opportunities">✳ ✳ ✳</span><span>Reviewed companies. A clear process. Support when you need it.</span></div>
          </div>
          <div className="ea-feature-card">
            <div className="ea-card-top"><span className="ea-live"><i /> OPEN OPPORTUNITIES</span><span className="ea-card-index">01 / 04</span></div>
            <div className="ea-card-illustration" aria-hidden="true"><div className="ea-sun"/><div className="ea-orbit ea-orbit-one"/><div className="ea-orbit ea-orbit-two"/><div className="ea-figure"><span/><i/><b/></div><div className="ea-step-block ea-step-one"/><div className="ea-step-block ea-step-two"/><div className="ea-step-block ea-step-three"/><div className="ea-stamp">YOUR<br/>NEXT<br/>CHAPTER</div></div>
            <div className="ea-card-caption"><div><small>THE PATH FORWARD</small><h2>Experience<br />that opens doors.</h2></div><span className="ea-arrow" aria-hidden="true">↗</span></div>
          </div>
        </div>
        <div className="ea-container ea-proof-strip"><span>OPEN TO ALL BACKGROUNDS</span><i/><span>VERIFIED COMPANIES</span><i/><span>MENTOR SUPPORT</span><i/><span>REAL PROJECT EXPERIENCE</span></div>
      </section>

      <section className="ea-section" id="how">
        <div className="ea-container">
          <div className="ea-section-head"><div><p className="ea-eyebrow"><span/>A straightforward process</p><h2>From application<br />to your first day.</h2></div><p>We make the steps clear so you can focus on preparing, learning and showing what you can do.</p></div>
          <div className="ea-steps">{steps.map(([n,title,copy])=><article className="ea-step" key={n}><span className="ea-step-no">{n}</span><span className="ea-step-mark" aria-hidden="true">↗</span><h3>{title}</h3><p>{copy}</p></article>)}</div>
        </div>
      </section>

      <section className="ea-section ea-dark-section" id="documents">
        <div className="ea-container ea-docs-grid">
          <div><p className="ea-eyebrow ea-eyebrow-light"><span/>Before you apply</p><h2>Bring your work.<br />Bring your story.</h2><p className="ea-dark-lead">EL ACCESS is open to applicants outside the EL VERSE network. You do not need an ELITES rank. You do need the documents below so companies can review applications fairly.</p><Link className="ea-text-link" href="/documents-required">See document requirements <span aria-hidden="true">→</span></Link></div>
          <div className="ea-doc-list"><div><span>01</span><strong>Secondary school proof</strong><small>SSCE, WAEC, NECO or equivalent</small></div><div><span>02</span><strong>Education proof</strong><small>Enrollment letter and transcript, or completion certificate</small></div><div><span>03</span><strong>Proof of skill</strong><small>Portfolio, GitHub, certificate or project evidence</small></div><p>Document verification is free. Your files are private to you and the review team.</p></div>
        </div>
      </section>

      <section className="ea-section ea-join-section">
        <div className="ea-container"><div className="ea-section-head"><div><p className="ea-eyebrow"><span/>Two ways to begin</p><h2>Whether you’re hiring<br />or looking to grow.</h2></div><p>A better early-career experience starts with clear expectations on both sides.</p></div>
          <div className="ea-join-grid">{opportunities.map(([tag,title,copy,href,cta],i)=><article className={`ea-join-card ${i===1?'is-company':''}`} key={tag}><p className="ea-card-tag">{tag}</p><h3>{title}</h3><p>{copy}</p><Link href={href}>{cta}<span aria-hidden="true">↗</span></Link><span className="ea-card-watermark" aria-hidden="true">{i===0?'A':'C'}</span></article>)}</div>
        </div>
      </section>

      <footer className="ea-footer"><div className="ea-container ea-footer-inner"><Link className="ea-brand" href="/"><img src="/assets/elaccess-logo.jpeg" alt=""/><span>EL <b>ACCESS</b><small>EARLY CAREER TECH</small></span></Link><p>Real opportunities. A stronger start.</p><div><Link href="/faq">FAQ</Link><Link href="/documents-required">Documents</Link><a href="mailto:support@elverse.com">Support</a></div><small>© {new Date().getFullYear()} EL VERSE. All rights reserved.</small></div></footer>
    </main>
  );
}

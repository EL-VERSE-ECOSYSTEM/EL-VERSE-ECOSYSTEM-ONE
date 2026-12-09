import Link from 'next/link';
import './styles.css';

const topics = ['Frontend engineering','AI & machine learning','Design systems','Startups','Open source'];
const creators = [
  { name: 'Ada Builds', role: 'Frontend engineer · Lagos', initials: 'AB', color: 'pink' },
  { name: 'Kofi Mensah', role: 'Product designer · Accra', initials: 'KM', color: 'violet' },
  { name: 'Tomi A.', role: 'Founder · Nairobi', initials: 'TA', color: 'cyan' },
];

export default function NexelHomePage() {
  return <main className="nx-page" data-arm="nexel">
    <nav className="nx-nav">
      <Link href="/" className="nx-brand"><img src="/assets/nexel-logo.jpeg" alt=""/><span>NEXEL</span></Link>
      <div className="nx-navlinks"><Link href="/explore">Explore</Link><Link href="/creators">Creators</Link><Link href="/channels">Channels</Link></div>
      <div className="nx-actions"><Link href="/login" className="nx-login">Log in</Link><Link href="/register" className="nx-join">Join NEXEL <span>↗</span></Link></div>
    </nav>

    <section className="nx-hero">
      <div className="nx-hero-copy">
        <div className="nx-eyebrow"><span className="nx-live"/> BUILT FOR AFRICAN TECH</div>
        <h1>Where African<br/><em>tech talks.</em></h1>
        <p>A community for builders, learners, freelancers, and founders. Share what you’re making and find the people who help you make it better.</p>
        <div className="nx-hero-actions"><Link href="/register" className="nx-join nx-large">Create your account <span>↗</span></Link><Link href="/explore" className="nx-quiet">Browse the conversation <span>→</span></Link></div>
        <div className="nx-social-proof"><div className="nx-faces"><i>A</i><i>K</i><i>T</i><i>+</i></div><span><b>A community in motion</b><small>Meet the people building what’s next.</small></span></div>
      </div>
      <div className="nx-hero-art" aria-label="A preview of the NEXEL community feed">
        <div className="nx-orbit nx-orbit-one"/><div className="nx-orbit nx-orbit-two"/><div className="nx-orbit nx-orbit-three"/>
        <div className="nx-feed-card nx-feed-top"><div className="nx-post-head"><span className="nx-avatar pink">AB</span><span><b>Ada Builds</b><small>@adacodes · 12m</small></span><span className="nx-dots">···</span></div><p>Shipped my first open-source design system today. From “I should learn React” to components used by 40+ builders. Keep showing up. ✨</p><div className="nx-tags"><span>#buildinpublic</span><span>#frontend</span></div><div className="nx-post-foot"><span>♡ &nbsp; 128</span><span>◌ &nbsp; 24 replies</span><span>↗</span></div></div>
        <div className="nx-feed-card nx-feed-bottom"><div className="nx-post-head"><span className="nx-avatar cyan">KM</span><span><b>Kofi Mensah <i className="nx-check">✓</i></b><small>@kofimakes · 38m</small></span></div><p>Small reminder: your first version is allowed to be a little rough. That’s how you learn what the second one needs.</p><div className="nx-post-foot"><span>♡ &nbsp; 86</span><span>◌ &nbsp; 11 replies</span><span>↗</span></div></div>
        <div className="nx-float nx-float-one"><span>✳</span> Ideas in progress</div><div className="nx-float nx-float-two"><span>↗</span> Made in Africa</div>
      </div>
      <div className="nx-scroll">SCROLL TO EXPLORE <span>↓</span></div>
    </section>

    <section className="nx-topics"><span>GOOD CONVERSATIONS START WITH</span>{topics.map((topic,i)=><b key={topic}>{topic}{i<topics.length-1&&<i>·</i>}</b>)}</section>

    <section className="nx-community">
      <div className="nx-section-intro"><div><span className="nx-kicker">A PLACE TO FIND YOUR PEOPLE</span><h2>Build out loud.<br/><em>Grow together.</em></h2></div><p>Less noise, more signal. NEXEL brings the people, ideas, and practical knowledge of African tech into one shared space.</p></div>
      <div className="nx-feature-grid"><article className="nx-feature nx-feature-wide"><div className="nx-feature-icon">↗</div><span>01 / SHARE THE WORK</span><h3>Show the process,<br/>not just the launch.</h3><p>Post your latest build, ask a sharp question, and get useful feedback from people who understand the work.</p><div className="nx-mini-post"><div className="nx-mini-bar"><i/> <b/> <b/></div><div className="nx-mini-lines"><i/><i/><i/></div><div className="nx-mini-tags"><b>#buildinpublic</b><b>#webdev</b></div></div></article>
        <article className="nx-feature nx-feature-people"><div className="nx-feature-icon">◎</div><span>02 / FIND YOUR PEOPLE</span><h3>Good work travels<br/>further together.</h3><p>Follow builders, join focused channels, and find collaborators across the continent.</p><div className="nx-creator-stack">{creators.map(c=><div className="nx-creator-row" key={c.name}><span className={`nx-avatar ${c.color}`}>{c.initials}</span><span><b>{c.name}</b><small>{c.role}</small></span><span className="nx-follow">+</span></div>)}</div></article>
        <article className="nx-feature nx-feature-channels"><div className="nx-feature-icon">⌘</div><span>03 / GO DEEPER</span><h3>Find your corner<br/>of the internet.</h3><p>From AI research to product design, join conversations built around what you care about.</p><div className="nx-channel-pills"><b>◈ &nbsp; AI Builders <small>2.4k</small></b><b>▧ &nbsp; Product & Design <small>1.8k</small></b><b>⌘ &nbsp; Open Source NG <small>940</small></b></div></article></div>
    </section>

    <section className="nx-creators"><div><span className="nx-kicker">THE NEXT BIG IDEA IS A CONVERSATION AWAY</span><h2>Come curious.<br/><em>Leave connected.</em></h2><p>Bring your questions, your half-finished side project, and the lesson you just learned. There’s room for all of it here.</p><Link href="/register" className="nx-join nx-large">Find your people <span>↗</span></Link></div><div className="nx-creator-feature"><div className="nx-creator-orb"><span>NX</span></div><div className="nx-creator-caption"><span className="nx-live"/> A community made by builders<br/><small>From Lagos to Accra, Nairobi to everywhere.</small></div></div></section>

    <footer className="nx-footer"><Link href="/" className="nx-brand"><img src="/assets/nexel-logo.jpeg" alt=""/><span>NEXEL</span></Link><span>Made for the people building Africa’s tech future.</span><div><Link href="/explore">Explore</Link><Link href="/faq">Community guidelines</Link><Link href="/login">Log in</Link></div></footer>
  </main>;
}

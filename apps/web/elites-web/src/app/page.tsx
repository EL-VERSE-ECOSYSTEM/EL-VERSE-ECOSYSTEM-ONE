import Link from "next/link";
import { getTracks, getMentors } from "../lib/api";
import { rankInfo, testimonials, faqs, stats } from "../lib/data";

export const dynamic = "force-dynamic";

function Icon({ d, size = 22 }: { d: string; size?: number }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}
const icons = {
  arrow: "M5 12h14M13 6l6 6-6 6",
  check: "M20 6 9 17l-5-5",
  play: "M8 6l10 6-10 6Z",
  spark: "M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z",
  cap: "M3 8.5 12 4l9 4.5-9 4.5-9-4.5Zm3 2.2V14c0 1.7 2.7 3 6 3s6-1.3 6-3v-3.3l-6 3-6-3Z",
  people: "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 9v-1a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  chart: "M4 19h16M7 16V9m5 7V5m5 11v-7",
};

export default async function Home() {
  const [tracks, mentors] = await Promise.all([getTracks(), getMentors()]);
  return (
    <main>
      <header className="nav-wrap">
        <nav className="nav" aria-label="Primary">
          <Link className="brand" href="/" aria-label="ELITES home">
            <span className="brand-mark" aria-hidden="true"><Icon d={icons.spark} size={18} /></span>
            <span className="brand-name">ELITES</span>
          </Link>
          <div className="nav-links">
            <a href="#tracks">Tracks</a>
            <a href="#how">How it works</a>
            <a href="#mentors">Mentors</a>
            <a href="#ranks">Ranks</a>
            <a href="#faq">FAQ</a>
          </div>
          <div className="nav-actions">
            <Link className="nav-login" href="/learn">Log in</Link>
            <Link className="btn btn-primary btn-sm" href="#apply">Apply to learn</Link>
          </div>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-bg" aria-hidden="true">
          <span className="orb orb-blue" /><span className="orb orb-green" /><span className="orb orb-gold" />
          <span className="grid-lines" />
        </div>
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow"><span className="eyebrow-dot" aria-hidden="true" />The tech academy for real growth</p>
            <h1 className="hero-title">Learn the skill.<br /><span className="text-blue">Earn the rank.</span></h1>
            <p className="hero-lead">ELITES is a tech academy for people who want more than tutorials. Learn with mentors, build real projects, and move from E to S with a clear path.</p>
            <div className="hero-cta">
              <Link className="btn btn-primary btn-arrow" href="#apply">Apply to learn <Icon d={icons.arrow} size={18} /></Link>
              <Link className="btn btn-ghost" href="#how"><span className="btn-icon-circle" aria-hidden="true"><Icon d={icons.play} size={14} /></span>See how it works</Link>
            </div>
            <div className="hero-proof">
              <div className="proof-avatars" aria-hidden="true">
                <span className="avatar av-1">A</span><span className="avatar av-2">K</span><span className="avatar av-3">M</span><span className="avatar av-4">E</span>
              </div>
              <p className="proof-text"><strong>Built for serious learners.</strong> Mentors, projects, and a rank you can be proud of.</p>
            </div>
          </div>

          <div className="hero-visual" aria-label="ELITES learner dashboard preview">
            <div className="dash-card">
              <div className="dash-top">
                <div><p className="dash-card-label">Your learning path</p><p className="dash-card-title">Frontend Engineering</p></div>
                <span className="rank-pill rank-c">Rank C</span>
              </div>
              <div className="dash-progress">
                <div className="dash-progress-head"><span>Progress to Rank B</span><span className="dash-progress-num">62%</span></div>
                <div className="progress-track" role="meter" aria-valuenow={62} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to Rank B"><span className="progress-fill" style={{width:"62%"}} /></div>
              </div>
              <div className="dash-rows">
                <div className="dash-row"><span className="dash-row-icon icon-blue" aria-hidden="true"><Icon d={icons.cap} size={18} /></span><div className="dash-row-body"><p className="dash-row-title">Next lesson</p><p className="dash-row-sub">Start from your dashboard</p></div><span className="dash-row-meta">Live</span></div>
                <div className="dash-row"><span className="dash-row-icon icon-green" aria-hidden="true"><Icon d={icons.people} size={18} /></span><div className="dash-row-body"><p className="dash-row-title">Mentor feedback</p><p className="dash-row-sub">Book a Rank S mentor</p></div><span className="dash-row-meta green">Open</span></div>
                <div className="dash-row"><span className="dash-row-icon icon-gold" aria-hidden="true"><Icon d={icons.chart} size={18} /></span><div className="dash-row-body"><p className="dash-row-title">Weekly goal</p><p className="dash-row-sub">Track progress in real time</p></div><span className="dash-row-meta">Go</span></div>
              </div>
              <div className="dash-footer">
                <div className="dash-ranks" aria-label="Rank ladder E to S">
                  {(["E","D","C","B","A","S"] as const).map(r => <span key={r} className={`dash-rank ${r === "C" ? "is-current" : ""} ${"AB S".includes(r) && r !== "C" ? "is-ahead" : ""}`.trim()}>{r}</span>)}
                </div>
                <span className="dash-footer-note">you are here</span>
              </div>
            </div>
            <div className="float-note float-note-top"><span className="float-note-dot dot-green" aria-hidden="true" />Mentor AI is ready to help</div>
            <div className="float-note float-note-bottom"><span className="float-note-icon" aria-hidden="true"><Icon d={icons.check} size={14} /></span>Project reviewed &amp; approved</div>
          </div>
        </div>
        <div className="container hero-stats">
          {stats.map(s => (<div className="stat" key={s.label}><p className="stat-value">{s.value}</p><p className="stat-label">{s.label}</p><p className="stat-note">{s.note}</p></div>))}
        </div>
      </section>

      <section className="section" id="tracks" aria-labelledby="tracks-heading">
        <div className="container">
          <div className="section-head section-head-row">
            <div><p className="eyebrow">Learning tracks</p><h2 id="tracks-heading">Pick a track. Build something real.</h2><p className="section-lead">Every track is hands-on, mentor-guided, and built around the work real tech teams do. Tracks load from the live backend.</p></div>
            <Link className="btn btn-outline btn-sm" href="/learn/courses">See all courses</Link>
          </div>
          {tracks.length === 0 ? (
            <div className="panel"><div className="empty"><p className="empty-title">Tracks coming from the backend</p><p className="empty-text">Connect <code>NEXT_PUBLIC_API_URL</code> (or Supabase) and tracks will appear here in real time.</p></div></div>
          ) : (
          <div className="tracks-grid">
            {tracks.map((t) => (
              <article className={`track-card accent-${t.color}`} key={t.slug || t.name}>
                <div className="track-top">
                  <span className={`track-tag tag-${t.color}`}>{String(t.name).split(" ")[0]}</span>
                  <span className="track-duration">{t.duration}</span>
                </div>
                <h3 className="track-name">{t.name}</h3>
                <p className="track-desc">{t.description}</p>
                <ul className="track-outcomes">
                  {(t.outcomes || []).map(o => <li key={o}><span className="check" aria-hidden="true"><Icon d={icons.check} size={14} /></span>{o}</li>)}
                </ul>
                <div className="track-footer">
                  <span className="track-modules">{(t.modules||[]).length ? `${t.modules.length} modules · ${t.level}` : t.level}</span>
                  <span className="track-arrow" aria-hidden="true"><Icon d={icons.arrow} size={18} /></span>
                </div>
              </article>
            ))}
          </div>)}
        </div>
      </section>

      <section className="section section-soft" id="how" aria-labelledby="how-heading">
        <div className="container">
          <div className="section-head section-head-center"><p className="eyebrow">How it works</p><h2 id="how-heading">A clear path, not a content dump.</h2><p className="section-lead">Know what to learn, who’s guiding you, and how close you are to the next rank.</p></div>
          <div className="steps-grid">
            <div className="step"><div className="step-num">01</div><h3>Apply and get placed</h3><p>Tell us your goal. We place you on the right track and starting rank, so you begin where it makes sense.</p></div>
            <div className="step"><div className="step-num">02</div><h3>Learn by building</h3><p>Work through projects with mentor feedback and Mentor AI support. Real skills, not just watched videos.</p></div>
            <div className="step"><div className="step-num">03</div><h3>Rise through the ranks</h3><p>Earn your next rank by showing what you can do. From E to S, your progress is visible and earned.</p></div>
          </div>
        </div>
      </section>

      <section className="section" id="mentors" aria-labelledby="mentors-heading">
        <div className="container">
          <div className="section-head section-head-row">
            <div><p className="eyebrow">Mentorship</p><h2 id="mentors-heading">Learn from people who build for a living.</h2><p className="section-lead">Mentors review your work, answer the hard questions, and help you grow with confidence. Mentor profiles load live from the backend.</p></div>
          </div>
          {mentors.length === 0 ? (
            <div className="panel"><div className="empty"><p className="empty-title">Mentors load from the backend</p><p className="empty-text">Verified Rank S mentors will appear here in real time once available.</p></div></div>
          ) : (
          <div className="mentors-grid">
            {mentors.map((m) => (
              <article className="mentor-card" key={m.id || m.name}>
                <div className="mentor-top">
                  <div className={`mentor-avatar av-${m.accent || "blue"}`} aria-hidden="true">{m.name.split(" ").map(n=>n[0]).slice(0,2).join("")}</div>
                  <span className={`rank-pill rank-${String(m.rank||"s").toLowerCase()}`}>Rank {m.rank || "S"}</span>
                </div>
                <h3 className="mentor-name">{m.name}</h3>
                <p className="mentor-role">{m.role}</p>
                <p className="mentor-bio">{m.bio}</p>
                <p className="mentor-focus"><span className="focus-dot" aria-hidden="true" />{m.focus || (m.stack||[]).join(", ")}</p>
              </article>
            ))}
          </div>)}
          <div className="mentor-cta-banner">
            <div><h3>Not learning alone. Not stuck guessing.</h3><p>Every learner gets mentor guidance plus Mentor AI for the moments in between.</p></div>
            <Link className="btn btn-outline" href="#apply">Meet the academy</Link>
          </div>
        </div>
      </section>

      <section className="section section-soft" id="ranks" aria-labelledby="ranks-heading">
        <div className="container ranks-layout">
          <div className="ranks-copy">
            <p className="eyebrow">The rank system</p>
            <h2 id="ranks-heading">From E to S.<br />A path you can trust.</h2>
            <p className="section-lead">Ranks make growth visible. Each level has clear expectations, so you always know what “better” looks like—and how to get there. Only Rank S learners can become mentors.</p>
            <ul className="ranks-points">
              <li><span className="check check-blue" aria-hidden="true"><Icon d={icons.check} size={14} /></span><span><strong>Clear standards.</strong> Every rank is tied to real skills and projects.</span></li>
              <li><span className="check check-green" aria-hidden="true"><Icon d={icons.check} size={14} /></span><span><strong>Honest feedback.</strong> Mentors review your work before you level up.</span></li>
              <li><span className="check check-gold" aria-hidden="true"><Icon d={icons.check} size={14} /></span><span><strong>Pride in progress.</strong> Your rank reflects what you can actually do.</span></li>
            </ul>
          </div>
          <div className="ranks-ladder" aria-label="Rank ladder from S to E">
            {(["S","A","B","C","D","E"] as const).map((r) => {
              const info = rankInfo[r];
              return (
                <div className={`rank-row rank-row-${r.toLowerCase()}`} key={r}>
                  <span className="rank-letter" style={{color: info.color, background: info.bg}}>{r}</span>
                  <div className="rank-body"><p className="rank-label">{info.label}</p><p className="rank-note">{info.note}</p></div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" id="mentor-ai" aria-labelledby="ai-heading">
        <div className="container ai-layout">
          <div className="ai-visual">
            <div className="chat-card">
              <div className="chat-card-top"><span className="chat-spark" aria-hidden="true"><Icon d={icons.spark} size={16} /></span><div><p className="chat-title">Mentor AI</p><p className="chat-sub">Your learning companion · Rank D+</p></div><span className="chat-live">online</span></div>
              <div className="chat-bubbles">
                <div className="bubble bubble-user"><p>I'm stuck on React state. When should I lift it up?</p></div>
                <div className="bubble bubble-bot"><p className="bubble-bot-name">Mentor AI</p><p>Good question. Lift state up when two components need the same data. For your C-rank project, keep it in the closest shared parent—then pass it down as props.</p><p className="bubble-bot-tip">Want a small exercise to practice this?</p></div>
                <div className="bubble bubble-user"><p>Yes, give me one.</p></div>
              </div>
              <div className="chat-input-fake"><span>Ask Mentor AI anything...</span><span className="send-fake" aria-hidden="true"><Icon d={icons.arrow} size={16} /></span></div>
            </div>
          </div>
          <div className="ai-copy">
            <p className="eyebrow">Mentor AI</p>
            <h2 id="ai-heading">Guidance, even at 2 a.m.</h2>
            <p className="section-lead">Mentor AI helps you keep moving between mentor sessions. It explains concepts, reviews your thinking, and points you to the next right step. (Rank D+)</p>
            <ul className="ai-points">
              {["Explains concepts at your level","Suggests what to learn next for your rank","Helps you debug and think through problems","Works alongside your human mentor"].map(p => (
                <li key={p}><span className="check check-blue" aria-hidden="true"><Icon d={icons.check} size={14} /></span><span>{p}</span></li>
              ))}
            </ul>
            <Link className="btn btn-primary btn-arrow" href="/learn/mentor-ai">Try Mentor AI <Icon d={icons.arrow} size={18} /></Link>
          </div>
        </div>
      </section>

      <section className="section section-soft" id="stories" aria-labelledby="stories-heading">
        <div className="container">
          <div className="section-head section-head-center"><p className="eyebrow">Learner stories</p><h2 id="stories-heading">Real progress. Real confidence.</h2><p className="section-lead">Learners come in at different levels. They leave knowing what they can build.</p></div>
          <div className="quotes-grid">
            {testimonials.map((t) => (
              <figure className="quote-card" key={t.name}>
                <div className={`quote-mark mark-${t.accent}`} aria-hidden="true">“</div>
                <blockquote className="quote-text">{t.quote}</blockquote>
                <figcaption className="quote-person"><span className={`avatar av-${t.accent === "blue" ? "1" : t.accent === "green" ? "2" : "3"}`}>{t.name[0]}</span><span><span className="quote-name">{t.name}</span><span className="quote-meta">{t.meta}</span></span></figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="faq" aria-labelledby="faq-heading">
        <div className="container faq-layout">
          <div className="faq-copy"><p className="eyebrow">Questions</p><h2 id="faq-heading">A few things you might be wondering.</h2><p className="section-lead">If you're curious but not sure yet, that's a good place to start.</p><p className="faq-contact">Still have questions? <a className="inline-link" href="#apply">Send us a note</a>.</p></div>
          <div className="faq-list">
            {faqs.map((f) => (<details className="faq-item" key={f.q}><summary className="faq-q"><span>{f.q}</span><span className="faq-plus" aria-hidden="true" /></summary><p className="faq-a">{f.a}</p></details>))}
          </div>
        </div>
      </section>

      <section className="section section-soft" id="apply" aria-labelledby="apply-heading">
        <div className="container apply-layout">
          <div className="apply-copy">
            <p className="eyebrow">Apply to ELITES</p>
            <h2 id="apply-heading">Ready to grow for real?</h2>
            <p className="section-lead">Apply in a minute. We'll help you find the right track and starting rank. No pressure, no hype.</p>
            <div className="apply-points">
              <div className="apply-point"><Icon d={icons.check} size={18} /><span>Beginner-friendly, E-rank start</span></div>
              <div className="apply-point"><Icon d={icons.check} size={18} /><span>Mentor-guided, project-based</span></div>
              <div className="apply-point"><Icon d={icons.check} size={18} /><span>A clear path from E to S</span></div>
            </div>
          </div>
          <form className="apply-form" action="#" method="post">
            <div className="field"><label htmlFor="name">Full name</label><input id="name" name="name" type="text" autoComplete="name" placeholder="Your name" required /></div>
            <div className="field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></div>
            <div className="field"><label htmlFor="track">Track you’re interested in</label>
              <select id="track" name="track" defaultValue="">
                <option value="" disabled>Choose a track</option>
                {tracks.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
                <option value="not-sure">I'm not sure yet</option>
              </select>
            </div>
            <div className="field"><label htmlFor="goal">What do you want to achieve?</label><textarea id="goal" name="goal" rows={4} placeholder="Tell us a little about your goal..." /></div>
            <button type="submit" className="btn btn-primary btn-full btn-arrow">Apply to ELITES <Icon d={icons.arrow} size={18} /></button>
            <p className="form-note">By applying, you agree to be contacted about your application. No spam.</p>
          </form>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <div className="brand brand-footer"><span className="brand-mark" aria-hidden="true"><Icon d={icons.spark} size={18} /></span><span className="brand-name">ELITES</span></div>
            <p className="footer-tagline">A tech academy built on real mentorship.<br />From E to S, one project at a time.</p>
          </div>
          <div className="footer-cols">
            <div className="footer-col"><p className="footer-head">Academy</p><a href="#tracks">Tracks</a><a href="#mentors">Mentors</a><a href="#ranks">Rank system</a><a href="#mentor-ai">Mentor AI</a></div>
            <div className="footer-col"><p className="footer-head">Company</p><a href="#how">How it works</a><a href="#stories">Learner stories</a><a href="#faq">FAQ</a><a href="#apply">Apply</a></div>
            <div className="footer-col"><p className="footer-head">Connect</p><a href="mailto:hello@elites.academy">hello@elites.academy</a><a href="#apply">Become a mentor</a><a href="https://el-verse.com">el-verse.com</a></div>
          </div>
        </div>
        <div className="container footer-bottom"><p>© {new Date().getFullYear()} ELITES by El-Verse. All rights reserved.</p><p className="footer-bottom-note">Learn. Build. Rank up.</p></div>
      </footer>
    </main>
  );
}

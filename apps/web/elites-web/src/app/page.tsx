import Link from "next/link";
import { SiteNav } from "../components/site-nav";
import { tracks, mentors, testimonials, faqs, stats, rankInfo } from "../lib/data";

const rankOrder = ["S", "A", "B", "C", "D", "E"] as const;

export default function ElitesHomePage() {
  return (
    <>
      <SiteNav />

      <main id="main">
        {/* HERO */}
        <section className="hero" aria-label="Introduction">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">The ELITES Tech Academy</p>
              <h1>
                Learn the craft.
                <span className="hero-line-accent"> Build a real career.</span>
              </h1>
              <p className="hero-lead">
                ELITES is a tech academy for people who want more than tutorials. Learn with mentors,
                build real projects, and move from E rank to S with a path you can trust.
              </p>
              <div className="hero-actions">
                <Link className="btn btn-primary btn-learner btn-arrow" href="#apply">Apply to ELITES</Link>
                <Link className="btn btn-outline" href="#tracks">Explore the tracks</Link>
              </div>
              <div className="hero-proof">
                <div className="proof-avatars" aria-hidden="true">
                  <span className="pav pav-a">A</span>
                  <span className="pav pav-b">D</span>
                  <span className="pav pav-c">L</span>
                  <span className="pav pav-d">K</span>
                </div>
                <p className="proof-text">
                  <strong>A community built for growth.</strong> Mentors, learners, and real work in one place.
                </p>
              </div>
            </div>

            <div className="hero-panel" aria-label="Your learning snapshot">
              <div className="panel-card panel-main">
                <div className="panel-top">
                  <div>
                    <p className="panel-label">Learner snapshot</p>
                    <p className="panel-title">Your path to S rank</p>
                  </div>
                  <span className="rank-pill rank-c">C RANK</span>
                </div>

                <div className="path-bar" aria-label="Rank progress from E to S">
                  {rankOrder.slice().reverse().map((r) => (
                    <span
                      key={r}
                      className={`path-node ${r === "C" ? "is-current" : ""} ${["D", "E"].includes(r) ? "is-done" : ""}`}
                      title={rankInfo[r].label}
                    >
                      <span className="path-letter">{r}</span>
                    </span>
                  ))}
                </div>
                <div className="path-labels">
                  <span>Start</span>
                  <span className="path-labels-current">You are here: C</span>
                  <span>Top</span>
                </div>

                <div className="panel-rows">
                  <div className="panel-row">
                    <span className="panel-row-label">Current track</span>
                    <span className="panel-row-value">Frontend Engineering</span>
                  </div>
                  <div className="panel-row">
                    <span className="panel-row-label">Next milestone</span>
                    <span className="panel-row-value">Ship your capstone project</span>
                  </div>
                  <div className="panel-row">
                    <span className="panel-row-label">Mentor focus</span>
                    <span className="panel-row-value">Clean component structure</span>
                  </div>
                </div>

                <div className="panel-progress">
                  <div className="panel-progress-head">
                    <span>Progress to B rank</span>
                    <span className="panel-progress-num">62%</span>
                  </div>
                  <div className="progress-track" role="meter" aria-valuenow={62} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to B rank">
                    <span className="progress-fill" style={{ width: "62%" }} />
                  </div>
                </div>
              </div>

              <div className="panel-card panel-note">
                <div className="panel-note-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
                    <path d="M9 12l2 2 4-5" />
                  </svg>
                </div>
                <div>
                  <p className="panel-note-title">Mentor-reviewed, not guesswork</p>
                  <p className="panel-note-text">Every rank-up comes from real work reviewed by a mentor.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ROLE / TRUST STRIP */}
        <section className="role-strip" aria-label="Built for every role">
          <div className="wrap role-strip-inner">
            <p className="role-strip-label">One academy. A clear place for everyone.</p>
            <div className="role-pills">
              <span className="role-pill"><span className="dot dot-blue" />Learners grow</span>
              <span className="role-pill"><span className="dot dot-green" />Tutors mentor</span>
              <span className="role-pill"><span className="dot dot-purple" />Admins run</span>
              <span className="role-pill"><span className="dot dot-gold" />Super Admin leads</span>
            </div>
          </div>
        </section>

        {/* STATS */}
        <section className="stats-band" aria-label="Academy at a glance">
          <div className="wrap stats-grid">
            {stats.map((s) => (
              <div className="stat" key={s.label}>
                <p className="stat-value">{s.value}</p>
                <p className="stat-label">{s.label}</p>
                <p className="stat-note">{s.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="section section-soft" id="how" aria-labelledby="how-heading">
          <div className="wrap">
            <div className="section-head">
              <p className="eyebrow">How ELITES works</p>
              <h2 id="how-heading">A simple path from beginner to job-ready.</h2>
              <p>No noise. Just a clear track, a mentor in your corner, and work that proves what you can do.</p>
            </div>
            <div className="steps-grid">
              <div className="step-card">
                <span className="step-num">01</span>
                <h3>Find your level</h3>
                <p>We place you at the right rank, from E to S, so you start where you are—not where a syllabus assumes.</p>
              </div>
              <div className="step-card">
                <span className="step-num">02</span>
                <h3>Learn with a mentor</h3>
                <p>Follow a track built for real roles. Your mentor reviews your work and tells you exactly what to improve.</p>
              </div>
              <div className="step-card">
                <span className="step-num">03</span>
                <h3>Build and rank up</h3>
                <p>Ship projects, pass reviews, and move up the ranks. You finish with proof of skill, not just a certificate.</p>
              </div>
            </div>
          </div>
        </section>

        {/* TRACKS */}
        <section className="section" id="tracks" aria-labelledby="tracks-heading">
          <div className="wrap">
            <div className="section-head-row">
              <div className="section-head">
                <p className="eyebrow">Learning tracks</p>
                <h2 id="tracks-heading">Pick a track. Build something real.</h2>
                <p>Each track is a guided path with projects, mentor reviews, and a clear outcome.</p>
              </div>
              <Link className="btn btn-soft btn-arrow" href="/dashboard">See your dashboard</Link>
            </div>
            <div className="tracks-grid">
              {tracks.map((t) => (
                <article className={`track-card accent-${t.color}`} key={t.slug}>
                  <div className="track-top">
                    <span className={`track-tag tag-${t.color}`}>{t.level}</span>
                    <span className="track-duration">{t.duration}</span>
                  </div>
                  <h3 className="track-name">{t.name}</h3>
                  <p className="track-desc">{t.description}</p>
                  <ul className="track-outcomes">
                    {t.outcomes.map((o) => (
                      <li key={o}>
                        <span className="check" aria-hidden="true">
                          <svg viewBox="0 0 16 16" width="14" height="14" fill="none"><path d="M3 8.5l3.2 3L13 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </span>
                        {o}
                      </li>
                    ))}
                  </ul>
                  <div className="track-footer">
                    <span className="track-modules">{t.modules.length} modules</span>
                    <span className="track-arrow" aria-hidden="true">→</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* RANK SYSTEM */}
        <section className="section section-soft" id="ranks" aria-labelledby="ranks-heading">
          <div className="wrap ranks-layout">
            <div className="ranks-intro">
              <p className="eyebrow">The rank system</p>
              <h2 id="ranks-heading">Know your level. Earn the next one.</h2>
              <p className="ranks-lead">
                Every learner starts at E and grows to S. Ranks are earned through real work—projects,
                reviews, and consistency—not just time spent watching.
              </p>
              <div className="ranks-note">
                <p className="ranks-note-strong">S is rare, and that&apos;s the point.</p>
                <p>It means you can build, lead, and ship at a professional standard. Most learners aim for B or A—and that&apos;s already a strong, hireable level.</p>
              </div>
            </div>
            <div className="ranks-list">
              {rankOrder.map((r) => {
                const info = rankInfo[r];
                return (
                  <div className={`rank-row ${r === "S" ? "rank-row-s" : ""}`} key={r}>
                    <span className="rank-badge" style={{ color: info.color, background: info.bg, borderColor: info.color + "33" }}>
                      {r}
                    </span>
                    <div className="rank-row-body">
                      <p className="rank-row-title">{info.label} {r === "E" && <span className="rank-row-hint">· starting point</span>}{r === "S" && <span className="rank-row-hint">· top performer</span>}</p>
                      <p className="rank-row-note">{info.note}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* MENTORS */}
        <section className="section" id="mentors" aria-labelledby="mentors-heading">
          <div className="wrap">
            <div className="section-head">
              <p className="eyebrow">Mentors</p>
              <h2 id="mentors-heading">Learn from people who build for a living.</h2>
              <p>Mentors guide your track, review your work, and help you grow with honest, practical feedback.</p>
            </div>
            <div className="mentors-grid">
              {mentors.map((m) => (
                <article className="mentor-card" key={m.name}>
                  <div className="mentor-top">
                    <div className={`mentor-avatar av-${m.accent}`} aria-hidden="true">
                      {m.name.split(" ").map(n => n[0]).slice(0,2).join("")}
                    </div>
                    <span className="mentor-rank" style={{ color: rankInfo[m.rank].color, background: rankInfo[m.rank].bg }}>
                      {m.rank} RANK
                    </span>
                  </div>
                  <h3 className="mentor-name">{m.name}</h3>
                  <p className="mentor-role">{m.role}</p>
                  <p className="mentor-focus"><span className={`dot dot-${m.accent === "blue" ? "blue" : m.accent === "green" ? "green" : "purple"}`} />{m.focus}</p>
                  <p className="mentor-bio">{m.bio}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* MENTOR AI */}
        <section className="section ai-band" id="mentor-ai" aria-labelledby="ai-heading">
          <div className="wrap ai-layout">
            <div className="ai-copy">
              <p className="eyebrow">Mentor AI</p>
              <h2 id="ai-heading">Stuck at midnight? You still have a mentor.</h2>
              <p className="ai-lead">
                Mentor AI knows your track and your rank. It explains concepts, reviews your approach,
                and points you to the next right lesson—so you keep moving between mentor sessions.
              </p>
              <ul className="ai-points">
                <li><span className="ai-point-icon ai-point-blue" aria-hidden="true">?</span><span><strong>Explain it clearly.</strong> Get plain-language answers with examples you can use.</span></li>
                <li><span className="ai-point-icon ai-point-green" aria-hidden="true">&#10003;</span><span><strong>Review your approach.</strong> Catch mistakes early and learn the better pattern.</span></li>
                <li><span className="ai-point-icon ai-point-purple" aria-hidden="true">&#8594;</span><span><strong>Know what&apos;s next.</strong> Get a learning step that fits your rank and goal.</span></li>
              </ul>
              <Link className="btn btn-primary btn-learner btn-arrow" href="/mentor">Talk to Mentor AI</Link>
            </div>

            <div className="ai-chat" aria-label="Mentor AI example conversation">
              <div className="chat-window">
                <div className="chat-header">
                  <div className="chat-header-left">
                    <span className="chat-bot-mark" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3v2M7 7h10a2 2 0 012 2v6a4 4 0 01-4 4H9a4 4 0 01-4-4V9a2 2 0 012-2z"/><path d="M9 11h.01M15 11h.01M9 15h6"/></svg>
                    </span>
                    <div>
                      <p className="chat-title">Mentor AI</p>
                      <p className="chat-status"><span className="status-dot" />Ready to help</p>
                    </div>
                  </div>
                  <span className="chat-rank">C RANK</span>
                </div>
                <div className="chat-messages">
                  <div className="msg msg-user">
                    <p>I understand CSS flexbox, but my layout breaks on small screens. What should I fix first?</p>
                  </div>
                  <div className="msg msg-bot">
                    <p className="msg-bot-name">Mentor AI</p>
                    <p>Good question. For a C-rank frontend learner, check these in order:</p>
                    <ol className="chat-list">
                      <li><strong>Remove fixed widths.</strong> Use <code>max-width</code> and let items shrink.</li>
                      <li><strong>Allow wrapping.</strong> Add <code>flex-wrap: wrap</code> to the container.</li>
                      <li><strong>Stack on mobile.</strong> Switch to <code>flex-direction: column</code> under 768px.</li>
                    </ol>
                    <p className="chat-follow">Want me to review your layout code?</p>
                  </div>
                </div>
                <div className="chat-compose">
                  <span className="chat-compose-input">Ask Mentor AI anything...</span>
                  <span className="chat-send" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
                  </span>
                </div>
              </div>
              <p className="chat-caption">A preview of Mentor AI. Real answers, tuned to your rank.</p>
            </div>
          </div>
        </section>

        {/* OUTCOMES / FOR WHO */}
        <section className="section" aria-labelledby="outcomes-heading">
          <div className="wrap outcomes-layout">
            <div className="outcomes-copy">
              <p className="eyebrow">Built for serious learners</p>
              <h2 id="outcomes-heading">You bring the effort. We bring the structure.</h2>
              <p className="outcomes-lead">
                ELITES is for people who want to build real skill—whether you&apos;re writing your first line
                of code or pushing toward S rank.
              </p>
              <div className="outcomes-points">
                <div className="outcome-point">
                  <h3>For new learners (E–D)</h3>
                  <p>Start with foundations, small wins, and a mentor who keeps you from getting stuck in tutorial loops.</p>
                </div>
                <div className="outcome-point">
                  <h3>For growing builders (C–A)</h3>
                  <p>Go deeper with real projects, code reviews, and the habits that make you reliable on a team.</p>
                </div>
                <div className="outcome-point">
                  <h3>For top performers (S)</h3>
                  <p>Lead, mentor others, and take on the hardest problems. S rank is earned—and respected.</p>
                </div>
              </div>
            </div>
            <div className="outcomes-card">
              <p className="outcomes-card-label">What you leave with</p>
              <ul className="outcomes-list">
                <li><span className="outcome-check" aria-hidden="true">&#10003;</span><span>Projects that show how you think, not just what you watched</span></li>
                <li><span className="outcome-check" aria-hidden="true">&#10003;</span><span>A mentor who knows your work and your goals</span></li>
                <li><span className="outcome-check" aria-hidden="true">&#10003;</span><span>A clear rank that reflects real skill</span></li>
                <li><span className="outcome-check" aria-hidden="true">&#10003;</span><span>The confidence to build, explain, and ship</span></li>
              </ul>
              <div className="outcomes-card-footer">
                <p className="outcomes-card-quote">&ldquo;The goal isn&apos;t to finish a course. It&apos;s to become someone who can build.&rdquo;</p>
                <p className="outcomes-card-by">The ELITES approach</p>
              </div>
            </div>
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="section section-soft" aria-labelledby="stories-heading">
          <div className="wrap">
            <div className="section-head">
              <p className="eyebrow">Learner stories</p>
              <h2 id="stories-heading">Progress you can feel.</h2>
              <p>Real learners, real work, real growth.</p>
            </div>
            <div className="stories-grid">
              {testimonials.map((t) => (
                <figure className={`story-card accent-${t.accent}`} key={t.name}>
                  <blockquote className="story-quote">&ldquo;{t.quote}&rdquo;</blockquote>
                  <figcaption className="story-by">
                    <span className={`story-avatar av-${t.accent}`} aria-hidden="true">{t.name[0]}</span>
                    <span>
                      <span className="story-name">{t.name}</span>
                      <span className="story-meta">{t.meta}</span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="section" id="faq" aria-labelledby="faq-heading">
          <div className="wrap faq-layout">
            <div className="faq-intro">
              <p className="eyebrow">Questions</p>
              <h2 id="faq-heading">A few things you might want to know.</h2>
              <p className="faq-lead">If you&apos;re unsure where to start, that&apos;s normal. Most ELITES learners started at E.</p>
              <a className="faq-contact" href="mailto:hello@elites.example">Still curious? hello@elites.example</a>
            </div>
            <div className="faq-list">
              {faqs.map((f) => (
                <details className="faq-item" key={f.q}>
                  <summary className="faq-q">
                    <span>{f.q}</span>
                    <span className="faq-plus" aria-hidden="true">+</span>
                  </summary>
                  <div className="faq-a">
                    <p>{f.a}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* APPLY / CTA */}
        <section className="section apply-section" id="apply" aria-labelledby="apply-heading">
          <div className="wrap apply-layout">
            <div className="apply-copy">
              <p className="eyebrow">Join ELITES</p>
              <h2 id="apply-heading">Ready to start building?</h2>
              <p className="apply-lead">
                Apply in a minute. Tell us where you are now, and we&apos;ll help you find the right track and rank.
              </p>
              <div className="apply-points">
                <p><span className="apply-check" aria-hidden="true">&#10003;</span>No experience needed to start at E</p>
                <p><span className="apply-check" aria-hidden="true">&#10003;</span>A mentor reviews your work, not a bot alone</p>
                <p><span className="apply-check" aria-hidden="true">&#10003;</span>You can talk to Mentor AI before you apply</p>
              </div>
              <div className="apply-contact">
                <p>Questions? <a href="mailto:hello@elites.example">hello@elites.example</a></p>
              </div>
            </div>

            <div className="apply-form-card">
              <form className="apply-form" action="https://formspree.io/f/your-id" method="POST">
                <div className="field">
                  <label htmlFor="name">Full name</label>
                  <input className="input" id="name" name="name" type="text" autoComplete="name" placeholder="Your name" required />
                </div>
                <div className="field">
                  <label htmlFor="email">Email address</label>
                  <input className="input" id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
                </div>
                <div className="field">
                  <label htmlFor="track">Track you&apos;re interested in</label>
                  <select className="input" id="track" name="track" defaultValue="">
                    <option value="" disabled>Choose a track</option>
                    {tracks.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
                    <option value="not-sure">Not sure yet</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="level">Where are you now?</label>
                  <select className="input" id="level" name="level" defaultValue="beginner">
                    <option value="beginner">I&apos;m new to tech (E rank)</option>
                    <option value="some-basics">I know some basics (D rank)</option>
                    <option value="intermediate">I can build small projects (C rank)</option>
                    <option value="advanced">I&apos;m already experienced (B–A rank)</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary btn-learner btn-arrow apply-submit">Apply to ELITES</button>
                <p className="form-note">No spam. We&apos;ll reply with your next step.</p>
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-inner">
          <div className="footer-brand">
            <div className="brand brand-footer">
              <span className="brand-mark" aria-hidden="true">E</span>
              <span>
                <span className="brand-name">ELI<span>TES</span></span>
                <span className="brand-tag">Tech Academy</span>
              </span>
            </div>
            <p className="footer-tagline">A tech academy built on real mentorship.<br />From E to S, one project at a time.</p>
            <div className="footer-socials">
              <a className="social" href="https://x.com" aria-label="X" target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              </a>
              <a className="social" href="https://www.linkedin.com" aria-label="LinkedIn" target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.61 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 110-4.12 2.06 2.06 0 010 4.12zM7.12 20.45H3.56V9h3.56v11.45z"/></svg>
              </a>
              <a className="social" href="https://www.youtube.com" aria-label="YouTube" target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 00-2.11-2.13C19.55 3.57 12 3.57 12 3.57s-7.55 0-9.39.5A3 3 0 00.5 6.2 31.2 31.2 0 000 12a31.2 31.2 0 00.61 5.8 3 3 0 002.11 2.13c1.84.5 9.39.5 9.39.5s7.55 0 9.39-.5a3 3 0 002.11-2.13A31.2 31.2 0 0024 12a31.2 31.2 0 00-.5-5.8zM9.55 15.57V8.43L15.82 12l-6.27 3.57z"/></svg>
              </a>
            </div>
          </div>
          <div className="footer-cols">
            <div className="footer-col">
              <p className="footer-head">Academy</p>
              <Link href="#tracks">Tracks</Link>
              <Link href="#mentors">Mentors</Link>
              <Link href="#ranks">Rank system</Link>
              <Link href="/mentor">Mentor AI</Link>
            </div>
            <div className="footer-col">
              <p className="footer-head">Product</p>
              <Link href="/dashboard">Learner dashboard</Link>
              <Link href="/mentor">Mentor AI chat</Link>
              <Link href="#apply">Apply</Link>
            </div>
            <div className="footer-col">
              <p className="footer-head">Contact</p>
              <a href="mailto:hello@elites.example">hello@elites.example</a>
              <span className="footer-note">Lagos, Nigeria</span>
            </div>
          </div>
        </div>
        <div className="wrap footer-bottom">
          <p>&copy; {new Date().getFullYear()} ELITES. Part of the EL VERSE ecosystem.</p>
          <p className="footer-bottom-note">Built for learners who mean it.</p>
        </div>
      </footer>
    </>
  );
}

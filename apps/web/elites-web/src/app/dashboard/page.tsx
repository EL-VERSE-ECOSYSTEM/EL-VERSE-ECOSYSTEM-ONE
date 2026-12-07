import Link from "next/link";
import { SiteNav } from "../../components/site-nav";
import { learnerProgress, rankInfo, tracks } from "../../lib/data";

const rankOrder = ["S", "A", "B", "C", "D", "E"] as const;

const upcoming = [
  { title: "State management patterns", type: "Lesson", due: "Today", tag: "blue" },
  { title: "Build a responsive dashboard", type: "Project", due: "In 2 days", tag: "green" },
  { title: "Mentor review: component structure", type: "Review", due: "Friday", tag: "purple" },
];

const skillAreas = [
  { name: "HTML & semantics", level: 85, color: "blue" },
  { name: "CSS & layout", level: 72, color: "blue" },
  { name: "JavaScript fundamentals", level: 64, color: "green" },
  { name: "React & components", level: 48, color: "purple" },
  { name: "Testing & debugging", level: 35, color: "gold" },
];

export default function DashboardPage() {
  const p = learnerProgress;
  const r = rankInfo[p.rank];
  const next = rankInfo[p.nextRank];

  return (
    <>
      <SiteNav />
      <main className="dash">
        <div className="wrap">
          <div className="dash-header">
            <div>
              <p className="eyebrow">Learner dashboard</p>
              <h1 className="dash-title">Welcome back, {p.name}.</h1>
              <p className="dash-sub">You&apos;re on the {p.track} track. Keep the momentum going.</p>
            </div>
            <div className="dash-header-actions">
              <Link className="btn btn-primary btn-learner btn-arrow" href="/mentor">Ask Mentor AI</Link>
            </div>
          </div>

          <div className="dash-grid">
            {/* Rank card */}
            <section className="dash-card dash-card-rank" aria-labelledby="rank-heading">
              <div className="dash-card-top">
                <p className="dash-card-label" id="rank-heading">Your rank</p>
                <span className="rank-pill" style={{ color: r.color, background: r.bg, border: `1px solid ${r.color}33` }}>{p.rank} RANK</span>
              </div>
              <div className="rank-hero">
                <span className="rank-big" style={{ color: r.color }}>{p.rank}</span>
                <div className="rank-hero-text">
                  <p className="rank-hero-title">{r.label}</p>
                  <p className="rank-hero-note">{r.note}</p>
                </div>
              </div>
              <div className="path-bar" aria-label="Rank progress">
                {rankOrder.slice().reverse().map((rk) => (
                  <span key={rk} className={`path-node ${rk === p.rank ? "is-current" : ""} ${["D", "E"].includes(rk) ? "is-done" : ""}`}>
                    <span className="path-letter">{rk}</span>
                  </span>
                ))}
              </div>
              <div className="path-labels"><span>E</span><span className="path-labels-current">Current: {p.rank}</span><span>S</span></div>
              <div className="panel-progress" style={{ marginTop: 8 }}>
                <div className="panel-progress-head">
                  <span>Progress to {next.label}</span>
                  <span className="panel-progress-num">{p.progress}%</span>
                </div>
                <div className="progress-track" role="meter" aria-valuenow={p.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Progress to ${next.label}`}>
                  <span className="progress-fill" style={{ width: `${p.progress}%` }} />
                </div>
              </div>
            </section>

            {/* Stats */}
            <section className="dash-card" aria-labelledby="stats-heading">
              <p className="dash-card-label" id="stats-heading">This week</p>
              <div className="dash-stats">
                <div className="dash-stat">
                  <p className="dash-stat-value">{p.streakDays}</p>
                  <p className="dash-stat-label">day streak</p>
                </div>
                <div className="dash-stat">
                  <p className="dash-stat-value">{p.completedLessons}<span className="dash-stat-of">/{p.totalLessons}</span></p>
                  <p className="dash-stat-label">lessons done</p>
                </div>
                <div className="dash-stat">
                  <p className="dash-stat-value">{p.weeklyDone}<span className="dash-stat-of">/{p.weeklyGoal}</span></p>
                  <p className="dash-stat-label">weekly goal</p>
                </div>
              </div>
              <div className="dash-divider" />
              <p className="dash-card-label">Next up</p>
              <p className="dash-next">{p.nextLesson}</p>
              <Link className="btn btn-soft btn-sm btn-arrow" href="#lessons" style={{ marginTop: 14 }}>Continue learning</Link>
            </section>

            {/* Mentor note */}
            <section className="dash-card dash-card-note" aria-labelledby="note-heading">
              <p className="dash-card-label" id="note-heading">Mentor note</p>
              <div className="mentor-note-box">
                <div className="mentor-avatar av-green" aria-hidden="true" style={{ width: 40, height: 40, fontSize: 13 }}>DM</div>
                <div>
                  <p className="mentor-note-name">Daniel Mensah <span className="mentor-note-role">· Your mentor</span></p>
                  <p className="mentor-note-text">&ldquo;{p.mentorNote}&rdquo;</p>
                </div>
              </div>
              <div className="dash-divider" />
              <p className="dash-card-label">Need help now?</p>
              <p className="dash-help-text">Mentor AI can explain concepts and review your approach anytime.</p>
              <Link className="btn btn-soft btn-sm btn-arrow" href="/mentor">Open Mentor AI</Link>
            </section>
          </div>

          <div className="dash-grid-2">
            {/* Upcoming */}
            <section className="dash-card" id="lessons" aria-labelledby="upcoming-heading">
              <div className="dash-card-top">
                <p className="dash-card-label" id="upcoming-heading">Up next</p>
                <span className="dash-card-meta">{p.track}</span>
              </div>
              <ul className="task-list">
                {upcoming.map((t) => (
                  <li className="task" key={t.title}>
                    <span className={`task-dot dot-${t.tag === "blue" ? "blue" : t.tag === "green" ? "green" : "purple"}`} aria-hidden="true" />
                    <div className="task-body">
                      <p className="task-title">{t.title}</p>
                      <p className="task-meta">{t.type} · {t.due}</p>
                    </div>
                    <span className="task-go" aria-hidden="true">→</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Skills */}
            <section className="dash-card" aria-labelledby="skills-heading">
              <div className="dash-card-top">
                <p className="dash-card-label" id="skills-heading">Skill areas</p>
                <span className="dash-card-meta">Based on your work</span>
              </div>
              <div className="skills-list">
                {skillAreas.map((s) => (
                  <div className="skill" key={s.name}>
                    <div className="skill-head">
                      <span className="skill-name">{s.name}</span>
                      <span className="skill-val">{s.level}%</span>
                    </div>
                    <div className="progress-track" role="meter" aria-valuenow={s.level} aria-valuemin={0} aria-valuemax={100} aria-label={s.name}>
                      <span className={`progress-fill fill-${s.color}`} style={{ width: `${s.level}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Tracks preview */}
          <section className="dash-tracks" aria-labelledby="browse-heading">
            <div className="section-head-row">
              <div className="section-head">
                <p className="eyebrow">Explore tracks</p>
                <h2 id="browse-heading" style={{ fontSize: "clamp(26px,3.5vw,36px)" }}>Keep growing.</h2>
                <p>Tracks available across the ELITES academy.</p>
              </div>
            </div>
            <div className="dash-track-grid">
              {tracks.slice(0, 3).map((t) => (
                <article className={`track-card accent-${t.color}`} key={t.slug}>
                  <div className="track-top">
                    <span className={`track-tag tag-${t.color}`}>{t.level}</span>
                    <span className="track-duration">{t.duration}</span>
                  </div>
                  <h3 className="track-name" style={{ fontSize: 20 }}>{t.name}</h3>
                  <p className="track-desc">{t.description}</p>
                  <div className="track-footer">
                    <span className="track-modules">{t.modules.length} modules</span>
                    <span className="track-arrow" aria-hidden="true">→</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-bottom" style={{ borderTop: "1px solid var(--line)", paddingTop: 22 }}>
          <p>&copy; {new Date().getFullYear()} ELITES. Part of the EL VERSE ecosystem.</p>
          <p className="footer-bottom-note">Built for learners who mean it.</p>
        </div>
      </footer>
    </>
  );
}

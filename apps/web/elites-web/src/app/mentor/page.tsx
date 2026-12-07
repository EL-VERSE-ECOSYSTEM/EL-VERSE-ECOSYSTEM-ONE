import Link from "next/link";
import { PageHead, StatusPill } from "../../components/ui";
import { sessions } from "../../lib/catalog";

export default function MentorDashboard() {
  const pending = sessions.filter(s => s.status === "pending_payment" || s.status === "confirmed");
  return (
    <div>
      <PageHead eyebrow="Mentor dashboard" title="Welcome back, Amara." lead="Manage your sessions, learners, and earnings. You are an active Rank S mentor for Frontend/React." actions={<Link className="btn btn-primary btn-learner btn-sm" href="/mentor/availability" style={{background:"var(--tutor)"}}>Set availability</Link>} />
      <div className="kpi-grid">
        <div className="kpi"><p className="kpi-label">Upcoming sessions</p><p className="kpi-value">2</p><p className="kpi-note">Next: Dec 10, 2:00 PM</p></div>
        <div className="kpi"><p className="kpi-label">Pending requests</p><p className="kpi-value">1</p><p className="kpi-note">Needs response</p></div>
        <div className="kpi"><p className="kpi-label">Rating</p><p className="kpi-value">4.9</p><p className="kpi-note">38 reviews</p></div>
        <div className="kpi"><p className="kpi-label">Net earnings (Dec)</p><p className="kpi-value" style={{fontSize:28}}>₦127k</p><p className="kpi-note">After 15% platform fee</p></div>
      </div>
      <div className="two-col">
        <div className="panel">
          <div className="panel-head"><div><p className="panel-title">Upcoming sessions</p><p className="panel-sub">Sessions confirmed after Paystack payment verification.</p></div><Link className="btn btn-soft btn-sm" href="/mentor/sessions">View all</Link></div>
          <div className="row-list">
            {pending.map(s => (
              <div className="row-item" key={s.id}>
                <div><p className="row-title">{s.topic}</p><p className="row-meta">{s.learnerName} · {s.stack} · {new Date(s.scheduledAt).toLocaleString()}</p></div>
                <div className="row-actions"><StatusPill status={s.status} /><Link className="btn btn-soft btn-sm" href={`/mentor/sessions/${s.id}`}>Open</Link></div>
              </div>
            ))}
          </div>
        </div>
        <div className="panel panel-pad">
          <p className="dash-card-label">Mentor status</p>
          <div className="panel-rows">
            <div className="panel-row"><span className="panel-row-label">Rank</span><span className="panel-row-value" style={{color:"#C89B2C", fontWeight:800}}>S (Elite)</span></div>
            <div className="panel-row"><span className="panel-row-label">Verified stacks</span><span className="panel-row-value">React, Frontend</span></div>
            <div className="panel-row"><span className="panel-row-label">Payout</span><span className="panel-row-value">85% net (15% platform fee)</span></div>
            <div className="panel-row"><span className="panel-row-label">Rule</span><span className="panel-row-value">Mentor role is stack-scoped</span></div>
          </div>
          <div className="dash-divider" />
          <p style={{fontSize:14, color:"var(--ink-muted)", lineHeight:1.75}}>Only Rank S learners can be promoted to Mentor. Promotion is approved by MD, ELITES and scoped to a specific stack.</p>
        </div>
      </div>
    </div>
  );
}

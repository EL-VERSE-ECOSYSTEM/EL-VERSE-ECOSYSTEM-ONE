import Link from "next/link";
import { PageHead, StatusPill } from "../../components/ui";
import { getSessions } from "../../lib/api";

export const dynamic = "force-dynamic";

export default async function MentorDashboard() {
  const sessions = await getSessions();
  const pending = sessions.filter(s => s.status === "pending_payment" || s.status === "confirmed");
  const completed = sessions.filter(s => s.status === "completed");
  const earnings = completed.reduce((n,s)=>n+Math.round((s.amount||0)*0.85),0);
  return (
    <div>
      <PageHead eyebrow="Mentor dashboard" title="Welcome back." lead="Manage your sessions, learners, and earnings. Data loads in real time from the backend." actions={<Link className="btn btn-primary btn-mentor btn-arrow btn-sm" href="/mentor/sessions">View sessions</Link>} />
      <div className="kpi-grid">
        <div className="kpi"><p className="kpi-label">Pending / upcoming</p><p className="kpi-value" style={{color:"#16A34A"}}>{pending.length}</p><p className="kpi-note">Needs attention</p></div>
        <div className="kpi"><p className="kpi-label">Sessions (all)</p><p className="kpi-value">{sessions.length}</p><p className="kpi-note">From backend</p></div>
        <div className="kpi"><p className="kpi-label">Completed</p><p className="kpi-value">{completed.length}</p><p className="kpi-note">All time</p></div>
        <div className="kpi"><p className="kpi-label">Net earnings</p><p className="kpi-value">₦{earnings.toLocaleString()}</p><p className="kpi-note">After 15% fee</p></div>
      </div>
      <div className="panel">
        <div className="table-wrap">
          <div style={{padding:"18px 22px", borderBottom:"1px solid var(--line)"}}><p className="dash-card-label" style={{margin:0}}>Sessions</p></div>
          {sessions.length === 0 ? <div className="empty"><p className="empty-title">No sessions yet</p><p className="empty-text">Sessions will appear here in real time.</p></div> : (
          <table className="table"><thead><tr><th>Learner</th><th>Topic</th><th>When</th><th>Status</th><th></th></tr></thead><tbody>
            {sessions.slice(0,8).map(s => (
              <tr key={s.id}><td className="t-strong">{s.learner_name || "Learner"}</td><td>{s.topic}<div style={{fontSize:12,color:"var(--ink-faint)",fontWeight:500}}>{s.stack}</div></td><td>{s.scheduled_at ? new Date(s.scheduled_at).toLocaleString() : "—"}</td><td><StatusPill status={s.status} /></td><td><Link className="btn btn-soft btn-sm" href={`/mentor/sessions/${s.id}`}>Open</Link></td></tr>
            ))}
          </tbody></table>)}
        </div>
      </div>
    </div>
  );
}

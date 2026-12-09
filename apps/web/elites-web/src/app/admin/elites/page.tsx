import Link from "next/link";
import { PageHead, StatusPill } from "../../../components/ui";
import { getSessions, getMentors, getOverview } from "../../../lib/api";

export const dynamic = "force-dynamic";

export default async function AdminOverview() {
  const [sessions, mentors, overview] = await Promise.all([getSessions(), getMentors(), getOverview()]);
  const pending = sessions.filter(s => s.status === "pending_payment");
  return (
    <div>
      <PageHead eyebrow="Admin · Elites" title="Elites operations." lead="Monitor mentors, sessions, ranks, and payouts. Live data from the backend/Supabase." actions={<Link className="btn btn-primary btn-admin btn-sm" href="/admin/elites/mentor-applications">Review applications</Link>} />
      <div className="kpi-grid">
        <div className="kpi"><p className="kpi-label">Mentors</p><p className="kpi-value" style={{color:"#7C3AED"}}>{mentors.length}</p><p className="kpi-note">Registered</p></div>
        <div className="kpi"><p className="kpi-label">Sessions</p><p className="kpi-value">{sessions.length}</p><p className="kpi-note">Total</p></div>
        <div className="kpi"><p className="kpi-label">Pending payment</p><p className="kpi-value">{pending.length}</p><p className="kpi-note">Awaiting confirmation</p></div>
        <div className="kpi"><p className="kpi-label">Tracks</p><p className="kpi-value">{overview?.track_count ?? "—"}</p><p className="kpi-note">Live</p></div>
      </div>
      <div className="two-col">
        <div className="panel panel-pad">
          <p className="dash-card-label">Controls</p>
          <div className="row-list" style={{margin:"0 -8px"}}>
            {[["/admin/elites/mentor-applications","Mentor applications","S-only promotion review"],["/admin/elites/mentors","Mentors","Manage mentors by stack"],["/admin/elites/ranks","Rank oversight","A/S approval (MD only)"],["/admin/elites/payouts","Payouts","Approve & process payouts"],["/admin/elites/sessions","All sessions","Platform-wide sessions"]].map(([h,t,d]) => (
              <Link key={h} href={h} className="row-item" style={{padding:"14px 8px", textDecoration:"none"}}><div><p className="row-title">{t}</p><p className="row-meta">{d}</p></div><span style={{color:"var(--ink-faint)"}}>→</span></Link>
            ))}
          </div>
        </div>
        <div className="panel panel-pad">
          <p className="dash-card-label">Recent sessions</p>
          {sessions.length === 0 ? <p style={{fontSize:14,color:"var(--ink-muted)"}}>No sessions yet.</p> : (
            <div className="panel-rows">
              {sessions.slice(0,5).map(s => (
                <div className="panel-row" key={s.id}><span className="panel-row-label">{s.topic}</span><span className="panel-row-value"><StatusPill status={s.status} /></span></div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

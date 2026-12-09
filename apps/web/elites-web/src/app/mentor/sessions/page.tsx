import Link from "next/link";
import { PageHead, StatusPill } from "../../../components/ui";
import { getSessions } from "../../../lib/api";
export const dynamic = "force-dynamic";
export default async function MentorSessions() {
  const sessions = await getSessions();
  return (
    <div>
      <PageHead eyebrow="Sessions" title="Your sessions." lead="All sessions load from the backend in real time." />
      <div className="panel"><div className="table-wrap">
        {sessions.length === 0 ? <div className="empty"><p className="empty-title">No sessions</p><p className="empty-text">Nothing here yet.</p></div> :
        <table className="table"><thead><tr><th>Learner</th><th>Topic</th><th>When</th><th>Status</th><th></th></tr></thead><tbody>
          {sessions.map(s => <tr key={s.id}><td className="t-strong">{s.learner_name||"Learner"}</td><td>{s.topic}<div style={{fontSize:12,color:"var(--ink-faint)",fontWeight:500}}>{s.stack} · {s.duration_min} min</div></td><td>{s.scheduled_at?new Date(s.scheduled_at).toLocaleString():"—"}</td><td><StatusPill status={s.status} /></td><td><Link className="btn btn-soft btn-sm" href={`/mentor/sessions/${s.id}`}>Open</Link></td></tr>)}
        </tbody></table>}
      </div></div>
    </div>
  );
}

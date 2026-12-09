import { PageHead, StatusPill } from "../../../../components/ui";
import { getSessions } from "../../../../lib/api";
export const dynamic = "force-dynamic";
export default async function AdminSessions() {
  const sessions = await getSessions();
  return (
    <div>
      <PageHead eyebrow="Admin · Sessions" title="All sessions." lead="Platform-wide mentorship sessions. Real-time from backend." />
      <div className="panel"><div className="table-wrap">
        {sessions.length === 0 ? <div className="empty"><p className="empty-title">No sessions</p></div> :
        <table className="table"><thead><tr><th>ID</th><th>Topic</th><th>Mentor</th><th>Learner</th><th>Amount</th><th>Status</th></tr></thead><tbody>
          {sessions.map(s => <tr key={s.id}><td className="t-strong">{s.id}</td><td>{s.topic}<div style={{fontSize:12,color:"var(--ink-faint)",fontWeight:500}}>{s.stack}</div></td><td>{s.mentor_name||"—"}</td><td>{s.learner_name||"—"}</td><td>₦{Number(s.amount||0).toLocaleString()}</td><td><StatusPill status={s.status} /></td></tr>)}
        </tbody></table>}
      </div></div>
    </div>
  );
}

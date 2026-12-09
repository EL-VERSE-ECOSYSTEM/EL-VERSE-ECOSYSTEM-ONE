import Link from "next/link";
import { PageHead, StatusPill } from "../../../components/ui";
import { getSessions } from "../../../lib/api";

export const dynamic = "force-dynamic";

export default async function LearnerSessions() {
  const sessions = await getSessions();
  return (
    <div>
      <PageHead eyebrow="My sessions" title="Your mentorship sessions." lead="Sessions load from the backend in real time. A session becomes confirmed only after Paystack payment is verified." />
      <div className="panel">
        {sessions.length === 0 ? (
          <div className="empty"><p className="empty-title">No sessions yet</p><p className="empty-text">When you book a mentor session, it will appear here.</p></div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Topic</th><th>Mentor</th><th>When</th><th>Amount</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {sessions.map(s => (
                  <tr key={s.id}>
                    <td className="t-strong">{s.topic}<div style={{fontSize:12,color:"var(--ink-faint)", fontWeight:500}}>{s.stack} · {s.duration_min} min</div></td>
                    <td>{s.mentor_name || "—"}</td>
                    <td>{s.scheduled_at ? new Date(s.scheduled_at).toLocaleString() : "—"}</td>
                    <td>{s.amount != null ? `₦${Number(s.amount).toLocaleString()}` : "—"}</td>
                    <td><StatusPill status={s.status} /></td>
                    <td><Link className="btn btn-soft btn-sm" href={`/learn/sessions/${s.id}`}>Open</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

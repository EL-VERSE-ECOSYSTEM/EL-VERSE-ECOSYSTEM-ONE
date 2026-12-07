import Link from "next/link";
import { PageHead, StatusPill } from "../../../components/ui";
import { sessions } from "../../../lib/catalog";

export default function LearnerSessions() {
  return (
    <div>
      <PageHead eyebrow="My sessions" title="Your mentorship sessions." lead="Track upcoming and past sessions. A session becomes confirmed only after Paystack payment is verified." />
      <div className="panel">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Topic</th><th>Mentor</th><th>When</th><th>Amount</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {sessions.map(s => (
                <tr key={s.id}>
                  <td className="t-strong">{s.topic}<div style={{fontSize:12,color:"var(--ink-faint)", fontWeight:500}}>{s.stack} · {s.durationMin} min</div></td>
                  <td>{s.mentorName}</td>
                  <td>{new Date(s.scheduledAt).toLocaleString()}</td>
                  <td>₦{s.amount.toLocaleString()}</td>
                  <td><StatusPill status={s.status} /></td>
                  <td><Link className="btn btn-soft btn-sm" href={`/learn/sessions/${s.id}`}>Open</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

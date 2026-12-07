import { PageHead, StatusPill } from "../../../../components/ui";
import { sessions } from "../../../../lib/catalog";
export default function AdminSessions() {
  return (
    <div>
      <PageHead eyebrow="Sessions" title="Session oversight." lead="Monitor all mentorship sessions, statuses, and disputes." />
      <div className="panel"><div className="table-wrap"><table className="table">
        <thead><tr><th>Topic</th><th>Mentor</th><th>Learner</th><th>When</th><th>Amount</th><th>Status</th></tr></thead>
        <tbody>{sessions.map(s => (<tr key={s.id}><td className="t-strong">{s.topic}</td><td>{s.mentorName}</td><td>{s.learnerName}</td><td>{new Date(s.scheduledAt).toLocaleString()}</td><td>₦{s.amount.toLocaleString()}</td><td><StatusPill status={s.status} /></td></tr>))}</tbody>
      </table></div></div>
    </div>
  );
}

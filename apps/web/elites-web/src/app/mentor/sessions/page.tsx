import Link from "next/link";
import { PageHead, StatusPill } from "../../../components/ui";
import { sessions } from "../../../lib/catalog";
export default function MentorSessions() {
  return (
    <div>
      <PageHead eyebrow="Sessions" title="All sessions." lead="Your mentorship sessions across learners and stacks." />
      <div className="panel"><div className="table-wrap"><table className="table">
        <thead><tr><th>Topic</th><th>Learner</th><th>When</th><th>Amount</th><th>Status</th><th></th></tr></thead>
        <tbody>{sessions.map(s => (<tr key={s.id}><td className="t-strong">{s.topic}</td><td>{s.learnerName}</td><td>{new Date(s.scheduledAt).toLocaleString()}</td><td>₦{s.amount.toLocaleString()}</td><td><StatusPill status={s.status} /></td><td><Link className="btn btn-soft btn-sm" href={`/mentor/sessions/${s.id}`}>Open</Link></td></tr>))}</tbody>
      </table></div></div>
    </div>
  );
}

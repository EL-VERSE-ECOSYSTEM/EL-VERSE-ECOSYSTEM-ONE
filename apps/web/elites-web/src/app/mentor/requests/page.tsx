import { PageHead, StatusPill } from "../../../components/ui";
import { getSessions } from "../../../lib/api";
export const dynamic = "force-dynamic";
export default async function MentorRequests() {
  const sessions = (await getSessions()).filter(s => s.status === "pending_payment" || s.status === "confirmed");
  return (
    <div>
      <PageHead eyebrow="Requests" title="Session requests." lead="Requests load from the backend. Confirmed means payment was verified by Paystack webhook." />
      <div className="panel"><div className="table-wrap">
        {sessions.length === 0 ? <div className="empty"><p className="empty-title">No requests</p><p className="empty-text">New session requests will appear here in real time.</p></div> :
        <table className="table"><thead><tr><th>Learner</th><th>Topic</th><th>When</th><th>Amount</th><th>Status</th></tr></thead><tbody>
          {sessions.map(s => <tr key={s.id}><td className="t-strong">{s.learner_name||"Learner"}</td><td>{s.topic}</td><td>{s.scheduled_at?new Date(s.scheduled_at).toLocaleString():"—"}</td><td>₦{Number(s.amount||0).toLocaleString()}</td><td><StatusPill status={s.status} /></td></tr>)}
        </tbody></table>}
      </div></div>
    </div>
  );
}

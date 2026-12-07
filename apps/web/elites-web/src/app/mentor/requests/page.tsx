import { PageHead, StatusPill } from "../../../components/ui";
import { sessions } from "../../../lib/catalog";

export default function RequestsPage() {
  const pending = sessions.filter(s => s.status === "pending_payment");
  return (
    <div>
      <PageHead eyebrow="Session requests" title="Booking requests." lead="Accept or decline session requests. A session is only confirmed after Paystack payment is verified." />
      <div className="panel">
        <div className="panel-head"><div><p className="panel-title">Pending</p><p className="panel-sub">Requests awaiting payment or confirmation.</p></div></div>
        {pending.length === 0 ? <div className="empty"><p className="empty-title">No pending requests</p><p className="empty-text">New requests will appear here in real time.</p></div> : (
          <div className="row-list">
            {pending.map(s => (
              <div className="row-item" key={s.id}>
                <div><p className="row-title">{s.topic}</p><p className="row-meta">{s.learnerName} · {s.stack} · {new Date(s.scheduledAt).toLocaleString()} · ₦{s.amount.toLocaleString()}</p></div>
                <div className="row-actions"><StatusPill status={s.status} /><button className="btn btn-soft btn-sm" type="button">Decline</button><button className="btn btn-primary btn-sm" type="button" style={{background:"var(--tutor)"}}>Accept</button></div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

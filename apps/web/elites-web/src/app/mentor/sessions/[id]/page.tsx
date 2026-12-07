import { notFound } from "next/navigation";
import { PageHead, StatusPill } from "../../../../components/ui";
import { sessions } from "../../../../lib/catalog";

export default async function MentorSessionRoom({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = sessions.find(x => x.id === id);
  if (!s) return notFound();
  return (
    <div>
      <PageHead eyebrow="Session room" title={s.topic} lead={`Learner: ${s.learnerName} · ${new Date(s.scheduledAt).toLocaleString()}`} actions={<StatusPill status={s.status} />} />
      <div className="two-col">
        <div className="panel panel-pad">
          <p className="dash-card-label">Session notes</p>
          <textarea className="input" rows={10} placeholder="Session notes, action items, and recommendations..." style={{minHeight:220, paddingTop:12}} />
          <div style={{display:"flex", gap:10, marginTop:14, flexWrap:"wrap"}}>
            <button className="btn btn-primary btn-sm" type="button" style={{background:"var(--tutor)"}}>Mark complete</button>
            <button className="btn btn-soft btn-sm" type="button">Start session</button>
          </div>
        </div>
        <div className="panel panel-pad">
          <p className="dash-card-label">Details</p>
          <div className="panel-rows">
            <div className="panel-row"><span className="panel-row-label">Learner</span><span className="panel-row-value">{s.learnerName}</span></div>
            <div className="panel-row"><span className="panel-row-label">Stack</span><span className="panel-row-value">{s.stack}</span></div>
            <div className="panel-row"><span className="panel-row-label">Duration</span><span className="panel-row-value">{s.durationMin} min</span></div>
            <div className="panel-row"><span className="panel-row-label">Payout (net)</span><span className="panel-row-value">₦{Math.round(s.amount*0.85).toLocaleString()}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

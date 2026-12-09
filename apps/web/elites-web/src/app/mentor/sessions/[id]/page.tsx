import { notFound } from "next/navigation";
import { PageHead, StatusPill } from "../../../../components/ui";
import { getSession } from "../../../../lib/api";
export const dynamic = "force-dynamic";
export default async function MentorSessionRoom({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getSession(id);
  if (!s) return notFound();
  return (
    <div>
      <PageHead eyebrow="Session" title={s.topic} lead={`With ${s.learner_name || "learner"} · ${s.scheduled_at ? new Date(s.scheduled_at).toLocaleString() : ""}`} actions={<StatusPill status={s.status} />} />
      <div className="panel panel-pad">
        <p className="dash-card-label">Session details</p>
        <div className="panel-rows">
          <div className="panel-row"><span className="panel-row-label">Learner</span><span className="panel-row-value">{s.learner_name||"—"}</span></div>
          <div className="panel-row"><span className="panel-row-label">Stack</span><span className="panel-row-value">{s.stack}</span></div>
          <div className="panel-row"><span className="panel-row-label">Duration</span><span className="panel-row-value">{s.duration_min} min</span></div>
          <div className="panel-row"><span className="panel-row-label">Amount</span><span className="panel-row-value">₦{Number(s.amount||0).toLocaleString()}</span></div>
          <div className="panel-row"><span className="panel-row-label">Status</span><span className="panel-row-value">{s.status}</span></div>
        </div>
      </div>
    </div>
  );
}

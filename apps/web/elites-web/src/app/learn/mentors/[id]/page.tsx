import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead, RankPill, StatusPill } from "../../../../components/ui";
import { mentors } from "../../../../lib/catalog";

export default async function MentorProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const m = mentors.find(x => x.id === id);
  if (!m) return notFound();
  return (
    <div>
      <PageHead eyebrow="Mentor profile" title={m.name} lead={m.bio} actions={<RankPill rank={m.rank} />} />
      <div className="two-col">
        <div className="panel panel-pad">
          <p className="dash-card-label">About</p>
          <div className="panel-rows">
            <div className="panel-row"><span className="panel-row-label">Role</span><span className="panel-row-value">{m.role}</span></div>
            <div className="panel-row"><span className="panel-row-label">Stacks</span><span className="panel-row-value">{m.stack.join(", ")}</span></div>
            <div className="panel-row"><span className="panel-row-label">Rating</span><span className="panel-row-value">{m.rating} / 5 ({m.reviews} reviews)</span></div>
            <div className="panel-row"><span className="panel-row-label">Rate</span><span className="panel-row-value">₦{m.hourlyRate.toLocaleString()} / hour</span></div>
            <div className="panel-row"><span className="panel-row-label">Timezone</span><span className="panel-row-value">{m.timezone}</span></div>
            <div className="panel-row"><span className="panel-row-label">Status</span><span className="panel-row-value"><StatusPill status={m.status} /></span></div>
          </div>
        </div>
        <div className="panel panel-pad">
          <p className="dash-card-label">Book a session</p>
          <p style={{fontSize:15, color:"var(--ink-muted)", lineHeight:1.75, marginBottom:18}}>Sessions are booked by stack and topic. Payment is handled by Paystack (NGN). Your session is confirmed only after payment verification.</p>
          <div className="panel-rows" style={{marginBottom:18}}>
            <div className="panel-row"><span className="panel-row-label">Duration</span><span className="panel-row-value">30 or 45 minutes</span></div>
            <div className="panel-row"><span className="panel-row-label">Platform fee</span><span className="panel-row-value">15% (mentor receives 85%)</span></div>
            <div className="panel-row"><span className="panel-row-label">Cancellation</span><span className="panel-row-value">24h+: full refund</span></div>
          </div>
          <Link className="btn btn-primary btn-learner btn-arrow" href={`/learn/mentors/${m.id}/book`}>Book a session</Link>
        </div>
      </div>
    </div>
  );
}

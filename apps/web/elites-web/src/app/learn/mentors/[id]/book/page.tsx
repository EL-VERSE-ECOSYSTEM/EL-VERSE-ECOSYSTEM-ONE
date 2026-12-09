import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead, RankPill } from "../../../../../components/ui";
import { getMentor } from "../../../../../lib/api";

export const dynamic = "force-dynamic";

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const m = await getMentor(id);
  if (!m) return notFound();
  const rate = Number(m.hourly_rate || 0);
  const amount = Math.round(rate * 0.5); // 30 min
  const stacks = m.stack && m.stack.length ? m.stack : ["General"];
  return (
    <div>
      <PageHead eyebrow="Book a session" title={`Book time with ${(m.name||"mentor").split(" ")[0]}.`} lead="Pick a topic and a slot. You’ll confirm by paying with Paystack. The session becomes confirmed only after webhook verification." actions={m.rank ? <RankPill rank={m.rank as any} /> : undefined} />
      <div className="two-col">
        <div className="panel panel-pad">
          <form className="apply-form" action="#" method="post">
            <div className="field">
              <label htmlFor="stack">Stack</label>
              <select id="stack" name="stack" className="input" defaultValue={stacks[0]}>
                {stacks.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="topic">Topic</label>
              <input id="topic" name="topic" className="input" placeholder="e.g. Review my React component structure" required />
            </div>
            <div className="form-grid">
              <div className="field"><label htmlFor="date">Date</label><input id="date" name="date" type="date" className="input" required /></div>
              <div className="field"><label htmlFor="time">Time</label><input id="time" name="time" type="time" className="input" required /></div>
            </div>
            <div className="field">
              <label htmlFor="duration">Duration</label>
              <select id="duration" name="duration" className="input" defaultValue="30">
                <option value="30">30 minutes{rate ? ` (₦${amount.toLocaleString()})` : ""}</option>
                <option value="45">45 minutes{rate ? ` (₦${Math.round(rate*0.75).toLocaleString()})` : ""}</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="notes">Notes for the mentor (optional)</label>
              <textarea id="notes" name="notes" className="input" rows={4} placeholder="What do you want help with?" style={{minHeight:100, paddingTop:12}} />
            </div>
            <button type="button" className="btn btn-primary btn-learner btn-arrow">Continue to Paystack</button>
            <p className="form-note">Payment is initialized via the backend and confirmed by Paystack webhook before the session is marked confirmed.</p>
          </form>
        </div>
        <div className="panel panel-pad">
          <p className="dash-card-label">Booking summary</p>
          <div className="panel-rows">
            <div className="panel-row"><span className="panel-row-label">Mentor</span><span className="panel-row-value">{m.name}</span></div>
            <div className="panel-row"><span className="panel-row-label">Rank</span><span className="panel-row-value">{m.rank || "—"}</span></div>
            <div className="panel-row"><span className="panel-row-label">Rate</span><span className="panel-row-value">{rate ? `₦${rate.toLocaleString()}/hr` : "—"}</span></div>
            <div className="panel-row"><span className="panel-row-label">30-min session</span><span className="panel-row-value">{rate ? `₦${amount.toLocaleString()}` : "—"}</span></div>
            <div className="panel-row"><span className="panel-row-label">Status flow</span><span className="panel-row-value">pending payment → confirmed</span></div>
          </div>
          <div className="dash-divider" />
          <p style={{fontSize:14, color:"var(--ink-muted)", lineHeight:1.75}}>Cancellation: 24h+ full refund, 2–24h 50%, under 2h no refund. Mentor cancellation = full refund.</p>
          <div style={{marginTop:16}}><Link className="btn btn-soft btn-sm" href={`/learn/mentors/${m.id}`}>Back to profile</Link></div>
        </div>
      </div>
    </div>
  );
}

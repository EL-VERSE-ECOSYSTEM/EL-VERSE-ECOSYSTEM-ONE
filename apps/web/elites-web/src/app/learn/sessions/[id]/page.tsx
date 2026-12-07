import { notFound } from "next/navigation";
import { PageHead, StatusPill } from "../../../../components/ui";
import { sessions } from "../../../../lib/catalog";

export default async function SessionRoom({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = sessions.find(x => x.id === id);
  if (!s) return notFound();
  return (
    <div>
      <PageHead eyebrow="Session room" title={s.topic} lead={`With ${s.mentorName} · ${new Date(s.scheduledAt).toLocaleString()} · ${s.durationMin} minutes`} actions={<StatusPill status={s.status} />} />
      <div className="two-col" style={{gridTemplateColumns:"minmax(0,1.1fr) minmax(0,.9fr)"}}>
        <div className="panel panel-pad">
          <p className="dash-card-label">Session chat</p>
          <div className="chat-messages" style={{minHeight:320, border:"1px solid var(--line)", borderRadius:12, marginBottom:14}}>
            <div className="msg msg-bot"><p className="msg-bot-name">System</p><p>Session created. Payment confirmed sessions can start at the scheduled time.</p></div>
            <div className="msg msg-user"><p>Hi! I want feedback on my component structure.</p></div>
            <div className="msg msg-bot"><p className="msg-bot-name">{s.mentorName}</p><p>Great—share your repo or paste the component and we’ll walk through it.</p></div>
          </div>
          <div className="chat-compose" style={{padding:0, border:0}}>
            <input className="chat-input" placeholder="Type a message..." />
            <button className="chat-send-btn" type="button" aria-label="Send"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
          </div>
        </div>
        <div className="stack">
          <div className="panel panel-pad">
            <p className="dash-card-label">Session details</p>
            <div className="panel-rows">
              <div className="panel-row"><span className="panel-row-label">Mentor</span><span className="panel-row-value">{s.mentorName}</span></div>
              <div className="panel-row"><span className="panel-row-label">Learner</span><span className="panel-row-value">{s.learnerName}</span></div>
              <div className="panel-row"><span className="panel-row-label">Stack</span><span className="panel-row-value">{s.stack}</span></div>
              <div className="panel-row"><span className="panel-row-label">Amount</span><span className="panel-row-value">₦{s.amount.toLocaleString()}</span></div>
              <div className="panel-row"><span className="panel-row-label">Meeting</span><span className="panel-row-value">Link available when live</span></div>
            </div>
          </div>
          <div className="panel panel-pad">
            <p className="dash-card-label">Feedback</p>
            <p style={{fontSize:14, color:"var(--ink-muted)", lineHeight:1.7, marginBottom:12}}>After completion, both sides can leave a rating and note.</p>
            <select className="input" defaultValue="5" aria-label="Rating"><option value="5">5 - Excellent</option><option value="4">4 - Good</option><option value="3">3 - Okay</option><option value="2">2 - Needs work</option><option value="1">1 - Poor</option></select>
            <textarea className="input" rows={3} placeholder="Share feedback..." style={{marginTop:10, minHeight:90, paddingTop:12}} />
            <button className="btn btn-soft btn-sm" style={{marginTop:10}} type="button">Submit feedback</button>
          </div>
        </div>
      </div>
    </div>
  );
}

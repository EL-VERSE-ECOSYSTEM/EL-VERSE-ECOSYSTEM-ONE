import Link from "next/link";
import { PageHead, StatusPill } from "../../../components/ui";

export default function AdminOverview() {
  return (
    <div>
      <PageHead eyebrow="ELITES admin" title="Arm overview." lead="Monitor mentorship, sessions, rank integrity, and payouts across ELITES." />
      <div className="kpi-grid">
        <div className="kpi"><p className="kpi-label">Active learners</p><p className="kpi-value">500+</p><p className="kpi-note">Across all stacks</p></div>
        <div className="kpi"><p className="kpi-label">Active mentors</p><p className="kpi-value">12</p><p className="kpi-note">Rank S, verified</p></div>
        <div className="kpi"><p className="kpi-label">Sessions (month)</p><p className="kpi-value">86</p><p className="kpi-note">74 completed</p></div>
        <div className="kpi"><p className="kpi-label">Revenue (month)</p><p className="kpi-value" style={{fontSize:28}}>₦2.4m</p><p className="kpi-note">Paystack verified</p></div>
      </div>
      <div className="two-col">
        <div className="panel panel-pad">
          <p className="dash-card-label">Action queue</p>
          <div className="row-list">
            {[{t:"Mentor applications",d:"2 pending review",h:"/admin/elites/mentor-applications",s:"pending"},{t:"Rank promotions (A/S)",d:"1 awaiting MD approval",h:"/admin/elites/ranks",s:"pending"},{t:"Payout batch",d:"3 mentors ready",h:"/admin/elites/payouts",s:"pending"}].map(x=>(
              <Link key={x.h} href={x.h} className="row-item" style={{paddingLeft:0,paddingRight:0,textDecoration:"none"}}>
                <div><p className="row-title">{x.t}</p><p className="row-meta">{x.d}</p></div>
                <StatusPill status={x.s} />
              </Link>
            ))}
          </div>
        </div>
        <div className="panel panel-pad">
          <p className="dash-card-label">Policy reminders</p>
          <ul className="outcomes-list">
            <li><span className="outcome-check" aria-hidden="true">!</span><span>Only <strong>Rank S</strong> learners can be promoted to Mentor.</span></li>
            <li><span className="outcome-check" aria-hidden="true">!</span><span>Mentor role is <strong>stack-scoped</strong>.</span></li>
            <li><span className="outcome-check" aria-hidden="true">!</span><span>Tutors can promote up to <strong>B only</strong>. A/S require MD.</span></li>
            <li><span className="outcome-check" aria-hidden="true">!</span><span>Paystack webhooks: verify HMAC SHA512, idempotency key <code>ps:&#123;ref&#125;</code>.</span></li>
          </ul>
        </div>
      </div>
    </div>
  );
}

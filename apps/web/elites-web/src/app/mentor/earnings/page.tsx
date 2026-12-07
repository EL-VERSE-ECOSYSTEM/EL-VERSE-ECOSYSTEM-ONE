import { PageHead } from "../../../components/ui";
const rows = [
  { date:"2026-12-02", session:"Portfolio project feedback", gross:7500, fee:1125, net:6375, status:"Paid" },
  { date:"2026-11-28", session:"React component structure", gross:7500, fee:1125, net:6375, status:"Paid" },
  { date:"2026-12-10", session:"Capstone review (upcoming)", gross:7500, fee:1125, net:6375, status:"Pending" },
];
export default function EarningsPage() {
  const net = rows.reduce((a,r)=>a+r.net,0);
  return (
    <div>
      <PageHead eyebrow="Earnings" title="Your earnings." lead="Session payments are processed via Paystack. Platform fee is 15%; you receive 85% net. Payouts are approved by MD." />
      <div className="kpi-grid">
        <div className="kpi"><p className="kpi-label">Net (shown)</p><p className="kpi-value" style={{fontSize:28}}>₦{net.toLocaleString()}</p><p className="kpi-note">After 15% fee</p></div>
        <div className="kpi"><p className="kpi-label">Gross</p><p className="kpi-value" style={{fontSize:28}}>₦{rows.reduce((a,r)=>a+r.gross,0).toLocaleString()}</p><p className="kpi-note">Before fee</p></div>
        <div className="kpi"><p className="kpi-label">Platform fee</p><p className="kpi-value" style={{fontSize:28}}>₦{rows.reduce((a,r)=>a+r.fee,0).toLocaleString()}</p><p className="kpi-note">15%</p></div>
        <div className="kpi"><p className="kpi-label">Payout status</p><p className="kpi-value" style={{fontSize:24}}>Pending</p><p className="kpi-note">Next batch: weekly</p></div>
      </div>
      <div className="panel"><div className="table-wrap"><table className="table">
        <thead><tr><th>Date</th><th>Session</th><th>Gross</th><th>Fee</th><th>Net</th><th>Status</th></tr></thead>
        <tbody>{rows.map((r,i)=>(<tr key={i}><td>{r.date}</td><td className="t-strong">{r.session}</td><td>₦{r.gross.toLocaleString()}</td><td>₦{r.fee.toLocaleString()}</td><td>₦{r.net.toLocaleString()}</td><td>{r.status}</td></tr>))}</tbody>
      </table></div></div>
    </div>
  );
}

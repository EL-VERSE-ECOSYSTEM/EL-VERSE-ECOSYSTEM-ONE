import { PageHead, StatusPill } from "../../../../components/ui";
const payouts = [
  { mentor:"Amara Osei", period:"Dec 1–7", gross:45000, fee:6750, net:38250, status:"pending" },
  { mentor:"Daniel Mensah", period:"Dec 1–7", gross:36000, fee:5400, net:30600, status:"pending" },
];
export default function PayoutsPage() {
  return (
    <div>
      <PageHead eyebrow="Payouts" title="Mentor payouts." lead="Review and approve payouts. Approved payouts trigger a Paystack Transfer; webhook confirms transfer.success before marking paid." />
      <div className="panel"><div className="table-wrap"><table className="table">
        <thead><tr><th>Mentor</th><th>Period</th><th>Gross</th><th>Fee (15%)</th><th>Net</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>{payouts.map((p,i)=>(<tr key={i}><td className="t-strong">{p.mentor}</td><td>{p.period}</td><td>₦{p.gross.toLocaleString()}</td><td>₦{p.fee.toLocaleString()}</td><td>₦{p.net.toLocaleString()}</td><td><StatusPill status={p.status} /></td><td><button className="btn btn-primary btn-sm" type="button" style={{background:"var(--admin)"}}>Approve transfer</button></td></tr>))}</tbody>
      </table></div></div>
    </div>
  );
}

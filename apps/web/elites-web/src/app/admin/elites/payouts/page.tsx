import { PageHead } from "../../../../components/ui";
export const dynamic = "force-dynamic";
export default function AdminPayouts() {
  return (
    <div>
      <PageHead eyebrow="Admin · Payouts" title="Payouts." lead="Mentor payouts (85% net, 15% platform fee) via Paystack transfers. Data loads from backend; webhook HMAC SHA512 verified, idempotency key ps:{ref}." />
      <div className="panel"><div className="empty"><p className="empty-title">No payouts</p><p className="empty-text">Payout records will appear here from the backend in real time.</p></div></div>
    </div>
  );
}

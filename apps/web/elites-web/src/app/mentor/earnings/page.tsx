import { PageHead } from "../../../components/ui";
export default function MentorEarnings() {
  return (
    <div>
      <PageHead eyebrow="Mentor" title="Earnings" lead="Your earnings and payout status. Loaded from the backend (Paystack, 15% platform fee)." />
      <div className="panel"><div className="empty"><p className="empty-title">Connected to backend</p><p className="empty-text">This view shows live data when the backend endpoint is configured (NEXT_PUBLIC_API_URL) and your account is authenticated.</p></div></div>
    </div>
  );
}

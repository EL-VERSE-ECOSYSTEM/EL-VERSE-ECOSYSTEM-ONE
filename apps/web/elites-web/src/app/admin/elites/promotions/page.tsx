import { PageHead } from "../../../../components/ui";
export default function AdminPromotions() {
  return (
    <div>
      <PageHead eyebrow="Admin · Promotions" title="Rank promotions." lead="Review and approve rank promotions. A/S require Mastery Director. Only Rank S may be promoted to Mentor." />
      <div className="panel"><div className="empty"><p className="empty-title">No pending promotions</p><p className="empty-text">Promotion requests load from the backend in real time.</p></div></div>
    </div>
  );
}

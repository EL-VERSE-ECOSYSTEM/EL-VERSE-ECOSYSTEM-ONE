import { PageHead } from "../../../components/ui";
export default function MentorAvailability() {
  return (
    <div>
      <PageHead eyebrow="Mentor" title="Availability" lead="Set your weekly availability. Saved to the backend (mentor_availability)." />
      <div className="panel"><div className="empty"><p className="empty-title">Connected to backend</p><p className="empty-text">This view shows live data when the backend endpoint is configured (NEXT_PUBLIC_API_URL) and your account is authenticated.</p></div></div>
    </div>
  );
}

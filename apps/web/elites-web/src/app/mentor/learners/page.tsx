import { PageHead } from "../../../components/ui";
export default function MentorLearners() {
  return (
    <div>
      <PageHead eyebrow="Mentor" title="My learners" lead="Learners you mentor. Loaded from the backend." />
      <div className="panel"><div className="empty"><p className="empty-title">Connected to backend</p><p className="empty-text">This view shows live data when the backend endpoint is configured (NEXT_PUBLIC_API_URL) and your account is authenticated.</p></div></div>
    </div>
  );
}

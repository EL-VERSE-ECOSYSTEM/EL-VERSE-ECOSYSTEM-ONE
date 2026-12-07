import { PageHead } from "../../../components/ui";
export default function CertificatesPage() {
  return (
    <div>
      <PageHead eyebrow="Certificates" title="Your certificates." lead="Certificates are issued when you complete a track and pass review. Each certificate includes a verifiable ID." />
      <div className="panel">
        <div className="empty"><p className="empty-title">No certificates yet</p><p className="empty-text">Complete a track and pass your capstone review to earn your first ELITES certificate.</p></div>
      </div>
    </div>
  );
}

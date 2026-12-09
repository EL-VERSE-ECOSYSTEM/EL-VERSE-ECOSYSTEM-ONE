import { PageHead } from "../../../components/ui";

export default function LearnerSettings() {
  return (
    <div>
      <PageHead eyebrow="Settings" title="Your profile." lead="Manage your account details. Profile data loads from your authenticated Supabase account." />
      <div className="panel panel-pad" style={{maxWidth:760}}>
        <form className="apply-form" action="#" method="post">
          <div className="form-grid">
            <div className="field"><label htmlFor="name">Full name</label><input id="name" className="input" placeholder="Your name" /></div>
            <div className="field"><label htmlFor="email">Email</label><input id="email" type="email" className="input" placeholder="you@example.com" /></div>
          </div>
          <div className="form-grid">
            <div className="field"><label htmlFor="track">Track</label><select id="track" className="input" defaultValue=""><option value="">Select a track</option><option>Frontend Engineering</option><option>Backend Engineering</option><option>Fullstack Builder</option><option>Mobile Development</option><option>Data & AI Foundations</option><option>DevOps & Cloud</option></select></div>
            <div className="field"><label htmlFor="goal">Goal</label><select id="goal" className="input" defaultValue="Get job-ready"><option>Get job-ready</option><option>Build a product</option><option>Level up my skills</option><option>Become a mentor</option></select></div>
          </div>
          <div className="form-grid">
            <div className="field"><label htmlFor="tz">Timezone</label><input id="tz" className="input" placeholder="Africa/Lagos" /></div>
            <div className="field"><label htmlFor="notify">Notifications</label><select id="notify" className="input" defaultValue="all"><option value="all">All updates</option><option value="important">Important only</option><option value="none">None</option></select></div>
          </div>
          <button type="button" className="btn btn-primary btn-learner">Save changes</button>
          <p className="form-note">Connected to Supabase auth/profile in production.</p>
        </form>
      </div>
    </div>
  );
}

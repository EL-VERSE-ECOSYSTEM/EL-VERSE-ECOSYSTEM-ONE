import { PageHead } from "../../../components/ui";
import { currentLearner } from "../../../lib/demo";

export default function SettingsPage() {
  const p = currentLearner;
  return (
    <div>
      <PageHead eyebrow="Settings" title="Your account." lead="Manage your profile, notifications, and learning preferences." />
      <div className="panel panel-pad" style={{maxWidth:760}}>
        <form className="apply-form" action="#" method="post">
          <div className="form-grid">
            <div className="field"><label htmlFor="name">Full name</label><input id="name" className="input" defaultValue={p.name} /></div>
            <div className="field"><label htmlFor="email">Email</label><input id="email" className="input" type="email" defaultValue="ama@example.com" /></div>
            <div className="field"><label htmlFor="stack">Primary stack</label><input id="stack" className="input" defaultValue={p.stack} /></div>
            <div className="field"><label htmlFor="rank">Current rank</label><input id="rank" className="input" defaultValue={p.rank} readOnly /></div>
          </div>
          <div className="field field-full"><label htmlFor="bio">Bio</label><textarea id="bio" className="input" rows={4} defaultValue="Frontend learner building toward B rank." style={{minHeight:100, paddingTop:12}} /></div>
          <div><button type="button" className="btn btn-primary btn-learner">Save changes</button><p className="help">Demo UI. In production this writes to your profile.</p></div>
        </form>
      </div>
    </div>
  );
}

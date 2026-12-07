import { PageHead, RankPill } from "../../../components/ui";
import { currentMentor } from "../../../lib/demo";

export default function MentorProfilePage() {
  return (
    <div>
      <PageHead eyebrow="Mentor profile" title="Your mentor profile." lead="This is what learners see. Your mentor role is stack-scoped and only active for verified stacks." actions={<RankPill rank="S" />} />
      <div className="panel panel-pad" style={{maxWidth:820}}>
        <form className="apply-form" action="#" method="post">
          <div className="form-grid">
            <div className="field"><label htmlFor="name">Name</label><input id="name" className="input" defaultValue={currentMentor.name} /></div>
            <div className="field"><label htmlFor="headline">Headline</label><input id="headline" className="input" defaultValue="Senior Frontend Engineer" /></div>
            <div className="field"><label htmlFor="rate">Hourly rate (NGN)</label><input id="rate" className="input" type="number" defaultValue={15000} /></div>
            <div className="field"><label htmlFor="tz">Timezone</label><input id="tz" className="input" defaultValue="Africa/Lagos" /></div>
          </div>
          <div className="field"><label htmlFor="stacks">Verified stacks (stack-scoped)</label><input id="stacks" className="input" defaultValue="React, Frontend" /></div>
          <div className="field"><label htmlFor="bio">Bio</label><textarea id="bio" className="input" rows={4} defaultValue="I help learners turn rough ideas into clean, accessible interfaces." style={{minHeight:110,paddingTop:12}} /></div>
          <button type="button" className="btn btn-primary" style={{background:"var(--tutor)"}}>Save profile</button>
          <p className="help">Only Rank S learners can be promoted to Mentor. Demotion below S suspends mentor role pending review.</p>
        </form>
      </div>
    </div>
  );
}

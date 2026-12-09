import { PageHead } from "../../../../components/ui";
export default function NewCourse() {
  return (
    <div>
      <PageHead eyebrow="Courses" title="Create a course." lead="Publish a course for your stack. Saved to the backend." />
      <div className="panel panel-pad" style={{maxWidth:760}}>
        <form className="apply-form" action="#" method="post">
          <div className="field"><label htmlFor="title">Title</label><input id="title" className="input" placeholder="Course title" /></div>
          <div className="form-grid">
            <div className="field"><label htmlFor="stack">Stack</label><input id="stack" className="input" placeholder="Frontend / Backend ..." /></div>
            <div className="field"><label htmlFor="rank">Rank level</label><select id="rank" className="input" defaultValue="D"><option>E</option><option>D</option><option>C</option><option>B</option><option>A</option><option>S</option></select></div>
          </div>
          <div className="field"><label htmlFor="desc">Description</label><textarea id="desc" className="input" rows={4} style={{minHeight:100,paddingTop:12}} placeholder="What learners will build" /></div>
          <button type="button" className="btn btn-primary btn-mentor">Save course</button>
          <p className="form-note">Submits to the backend when connected.</p>
        </form>
      </div>
    </div>
  );
}

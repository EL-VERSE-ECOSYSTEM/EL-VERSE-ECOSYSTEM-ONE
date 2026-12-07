import { PageHead } from "../../../../components/ui";
export default function NewCourse() {
  return (
    <div>
      <PageHead eyebrow="Course builder" title="Create a course." lead="Define the course, add lessons, and submit for review." />
      <div className="panel panel-pad" style={{maxWidth:820}}>
        <form className="apply-form" action="#" method="post">
          <div className="field"><label htmlFor="title">Course title</label><input id="title" className="input" placeholder="e.g. React Builder" /></div>
          <div className="form-grid">
            <div className="field"><label htmlFor="stack">Stack</label><input id="stack" className="input" placeholder="Frontend / React" /></div>
            <div className="field"><label htmlFor="rank">Minimum rank</label><select id="rank" className="input" defaultValue="D"><option>E</option><option>D</option><option>C</option><option>B</option><option>A</option><option>S</option></select></div>
          </div>
          <div className="field"><label htmlFor="summary">Summary</label><textarea id="summary" className="input" rows={4} style={{minHeight:110,paddingTop:12}} placeholder="What will learners build and learn?" /></div>
          <div className="field"><label htmlFor="price">Price (NGN, 0 for free)</label><input id="price" className="input" type="number" defaultValue={0} /></div>
          <button type="button" className="btn btn-primary" style={{background:"var(--tutor)"}}>Save draft</button>
          <p className="help">Demo UI. Production saves to courses and enforces mentor stack-scope.</p>
        </form>
      </div>
    </div>
  );
}

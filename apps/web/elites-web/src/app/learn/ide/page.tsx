import { PageHead } from "../../../components/ui";

export default function IdePage() {
  return (
    <div>
      <PageHead eyebrow="IDE" title="Practice in the ELITES IDE." lead="A focused space to write code, test ideas, and get Mentor AI feedback. (Monaco editor integration plugs in here.)" />
      <div className="two-col" style={{gridTemplateColumns:"minmax(0,1.5fr) minmax(0,.7fr)"}}>
        <div className="panel" style={{overflow:"hidden"}}>
          <div className="panel-head"><div><p className="panel-title">editor.js</p><p className="panel-sub">JavaScript · Frontend track</p></div><button className="btn btn-primary btn-learner btn-sm" type="button">Run</button></div>
          <pre style={{margin:0, padding:24, background:"#1b2430", color:"#E6EDF3", fontSize:13, lineHeight:1.8, overflow:"auto", minHeight:360, fontFamily:"ui-monospace, SFMono-Regular, Menlo, monospace"}}>{`// ELITES IDE — practice space
function greetLearner(name, rank) {
  return \`Welcome to ELITES, \${name}. You're at \${rank} rank.\`;
}

// Try it:
console.log(greetLearner("Ama", "C"));

// TODO: write a function that returns the next rank
// E -> D -> C -> B -> A -> S
function nextRank(rank) {
  const order = ["E","D","C","B","A","S"];
  const i = order.indexOf(rank);
  return i >= 0 && i < order.length - 1 ? order[i + 1] : rank;
}

console.log(nextRank("C")); // "B"
`}</pre>
        </div>
        <div className="stack">
          <div className="panel panel-pad">
            <p className="dash-card-label">Output</p>
            <pre style={{margin:0, padding:16, background:"#F6F8FA", border:"1px solid var(--line)", borderRadius:10, fontSize:13, lineHeight:1.7, color:"#334155", fontFamily:"ui-monospace, SFMono-Regular, Menlo, monospace"}}>{`Welcome to ELITES, Ama. You're at C rank.
B`}</pre>
          </div>
          <div className="panel panel-pad">
            <p className="dash-card-label">Mentor AI review</p>
            <p style={{fontSize:14, color:"var(--ink-muted)", lineHeight:1.75}}>Nice work. Your <code>nextRank</code> function handles the edge case (S stays S). Next step: add input validation and a small test.</p>
            <a className="btn btn-soft btn-sm btn-arrow" href="/learn/mentor-ai" style={{marginTop:12}}>Ask for a deeper review</a>
          </div>
        </div>
      </div>
    </div>
  );
}

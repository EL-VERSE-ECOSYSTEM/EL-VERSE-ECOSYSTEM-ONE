import { PageHead, RankPill } from "../../../components/ui";
import { currentLearner } from "../../../lib/demo";
import { rankInfo } from "../../../lib/data";

const history = [
  { from: "E", to: "D", stack: "Frontend", reason: "25% completion + 1 quiz passed", date: "2026-09-10", auto: true },
  { from: "D", to: "C", stack: "Frontend", reason: "50% completion + 1 project submitted", date: "2026-10-22", auto: false },
];

export default function ProgressPage() {
  const p = currentLearner;
  const order = ["E","D","C","B","A","S"] as const;
  return (
    <div>
      <PageHead eyebrow="Progress" title="Your rank journey." lead="Ranks are earned through real work—projects, reviews, and consistency. They are tracked per stack." />
      <div className="two-col">
        <div className="panel panel-pad">
          <p className="dash-card-label">Current rank ({p.stack})</p>
          <div style={{display:"flex", alignItems:"center", gap:16, margin:"8px 0 18px"}}>
            <span className="rank-big" style={{color:rankInfo[p.rank].color}}>{p.rank}</span>
            <div><p style={{fontWeight:750, fontSize:18}}>{rankInfo[p.rank].label}</p><p style={{fontSize:14, color:"var(--ink-muted)", lineHeight:1.7}}>{rankInfo[p.rank].note}</p></div>
          </div>
          <div className="panel-progress">
            <div className="panel-progress-head"><span>Progress to {p.nextRank}</span><span className="panel-progress-num">{p.progressToNext}%</span></div>
            <div className="progress-track"><span className="progress-fill" style={{width:`${p.progressToNext}%`}} /></div>
          </div>
          <div className="dash-divider" />
          <p className="dash-card-label">All ranks</p>
          <div className="ranks-list">
            {([...order].reverse()).map((rk) => {
              const info = rankInfo[rk];
              const current = rk === p.rank;
              return (
                <div className="rank-row" key={rk} style={{opacity: current || order.indexOf(rk) <= order.indexOf(p.rank) ? 1 : 0.55}}>
                  <span className="rank-badge" style={{color:info.color, background:info.bg, borderColor: info.color+"33"}}>{rk}</span>
                  <div className="rank-row-body">
                    <p className="rank-row-title">{info.label} {current && <span className="rank-row-hint">· you are here</span>}</p>
                    <p className="rank-row-note">{info.note}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="panel panel-pad">
          <p className="dash-card-label">Rank history</p>
          <div className="row-list">
            {history.map((h, i) => (
              <div className="row-item" key={i} style={{paddingLeft:0,paddingRight:0}}>
                <div>
                  <p className="row-title">{h.from} → {h.to} <span style={{color:"var(--ink-faint)", fontWeight:600}}>· {h.stack}</span></p>
                  <p className="row-meta">{h.reason}</p>
                  <p className="row-meta" style={{marginTop:4}}>{h.date} · {h.auto ? "Auto" : "Mentor approved"}</p>
                </div>
                <RankPill rank={h.to as any} />
              </div>
            ))}
          </div>
          <div className="dash-divider" />
          <p className="dash-card-label">How to rank up</p>
          <ul className="outcomes-list">
            <li><span className="outcome-check" aria-hidden="true">E→D</span><span>25% completion + 1 quiz passed (auto)</span></li>
            <li><span className="outcome-check" aria-hidden="true">D→C</span><span>50% completion + 1 project submitted</span></li>
            <li><span className="outcome-check" aria-hidden="true">C→B</span><span>75% completion + 1 capstone approved</span></li>
            <li><span className="outcome-check" aria-hidden="true">B→A</span><span>90% + 1 paid project delivered (MD only)</span></li>
            <li><span className="outcome-check" aria-hidden="true">A→S</span><span>100% + 3 paid projects + peer review ≥ 4.5 (MD only)</span></li>
          </ul>
        </div>
      </div>
    </div>
  );
}

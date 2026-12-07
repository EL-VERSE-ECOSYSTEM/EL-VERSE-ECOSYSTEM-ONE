import { PageHead } from "../../../components/ui";
const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
export default function AvailabilityPage() {
  return (
    <div>
      <PageHead eyebrow="Availability" title="Set your availability." lead="Learners book sessions from your open slots. Times are shown in your timezone." />
      <div className="panel">
        <div className="panel-head"><div><p className="panel-title">Weekly slots</p><p className="panel-sub">Timezone: Africa/Lagos · Slot length: 30 minutes</p></div><button className="btn btn-primary btn-sm" type="button" style={{background:"var(--tutor)"}}>Save availability</button></div>
        <div className="row-list">
          {days.map((d,i) => (
            <div className="row-item" key={d}>
              <div><p className="row-title">{d}</p><p className="row-meta">{i===0||i===6 ? "Unavailable" : "09:00 – 16:00 · 30-min slots"}</p></div>
              <div className="row-actions"><span className={`status-pill`} style={{color:i===0||i===6?"#7C8792":"#157a42", background:i===0||i===6?"#F3F5F2":"#ECF9F1", border:"1px solid #E3E7E2"}}>{i===0||i===6?"Off":"Active"}</span><button className="btn btn-soft btn-sm" type="button">Edit</button></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { PageHead, RankPill } from "../../../components/ui";

type Msg = { role: "user" | "assistant"; content: string };

const starters = [
  "Explain React state like I'm a C-rank learner",
  "How do I move from C to B rank?",
  "Review how I should structure a Node.js API",
  "Give me a 7-day study plan for frontend",
];

export default function MentorAIPage() {
  // Rank comes from profile in real app; default to D (access allowed). Gate is enforced server-side.
  const [rank] = useState<string>("D");
  const eligible = ["D","C","B","A","S"].includes(rank);
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: `Hey, I'm Mentor AI. I know ELITES tracks and ranks. Ask me a concept question, for a study plan, or paste code for a review.` },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send(text: string) {
    const value = (text ?? input).trim();
    if (!value || loading) return;
    const next: Msg[] = [...messages, { role: "user", content: value }];
    setMessages(next); setInput(""); setLoading(true);
    try {
      const res = await fetch("/api/mentor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.map(m => ({ role: m.role, content: m.content })), rank, track: "ELITES" }) });
      const data = await res.json();
      setMessages([...next, { role: "assistant", content: data.reply || "I couldn't answer that just now. Please try again." }]);
    } catch {
      setMessages([...next, { role: "assistant", content: "I couldn't reach Mentor AI right now. Check the backend URL / API config and try again." }]);
    } finally { setLoading(false); }
  }

  if (!eligible) {
    return (
      <div>
        <PageHead eyebrow="Mentor AI" title="Unlock Mentor AI at Rank D." lead="Mentor AI becomes available once you reach Rank D. It helps with concepts, code review, and study plans — it never replaces your human mentors." />
        <div className="panel panel-pad"><p style={{fontSize:15, color:"var(--ink-muted)"}}>Reach Rank D to unlock Mentor AI.</p></div>
      </div>
    );
  }

  return (
    <div>
      <PageHead eyebrow="Mentor AI" title="Your always-on mentor." lead="Ask questions, get code feedback, and plan your next step. Mentor AI knows ELITES ranks and tracks and gives guidance that matches your level." />
      <div className="two-col" style={{gridTemplateColumns:"minmax(0,1.4fr) minmax(0,.7fr)", alignItems:"start"}}>
        <div className="chat-shell">
          <div className="chat-top">
            <div className="chat-top-left">
              <div className="chat-ai-avatar" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z"/><path d="M18.5 14l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1Z"/></svg></div>
              <div><p className="chat-ai-name">Mentor AI</p><p className="chat-ai-sub">Personalized to your rank</p></div>
            </div>
            <span className="status-pill status-confirmed">online</span>
          </div>
          <div className="chat-messages" role="log" aria-label="Chat messages">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "assistant" ? "msg msg-bot" : "msg msg-user"}>
                {m.role === "assistant" && <p className="msg-bot-name">Mentor AI</p>}
                <p>{m.content}</p>
              </div>
            ))}
            {loading && <div className="msg msg-bot"><p className="msg-bot-name">Mentor AI</p><p style={{color:"var(--ink-muted)"}}>Thinking…</p></div>}
          </div>
          <div style={{padding:"10px 22px 0", display:"flex", gap:8, flexWrap:"wrap"}}>
            {starters.map(s => <button key={s} type="button" className="btn btn-soft btn-sm" style={{fontSize:12, padding:"7px 12px"}} onClick={() => send(s)}>{s}</button>)}
          </div>
          <div className="chat-compose">
            <input className="chat-input" placeholder="Ask Mentor AI anything..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); send(input); } }} />
            <button className="chat-send-btn" type="button" aria-label="Send" onClick={() => send(input)} disabled={loading}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
            </button>
          </div>
        </div>

        <div className="stack">
          <div className="panel panel-pad">
            <p className="dash-card-label">Your context</p>
            <div className="panel-rows">
              <div className="panel-row"><span className="panel-row-label">Rank</span><span className="panel-row-value">{rank}</span></div>
              <div className="panel-row"><span className="panel-row-label">Track</span><span className="panel-row-value">ELITES</span></div>
            </div>
          </div>
          <div className="panel panel-pad">
            <p className="dash-card-label">What Mentor AI can do</p>
            <ul className="list-clean">
              {["Explain concepts at your level","Review code and spot issues","Build a study plan","Suggest next courses & projects","Practice quiz questions","Recommend a human mentor when needed"].map(x => <li key={x}><span className="list-check" aria-hidden="true">✓</span><span>{x}</span></li>)}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

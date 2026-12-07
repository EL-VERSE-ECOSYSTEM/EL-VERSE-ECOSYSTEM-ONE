"use client";

import { useState, useRef, useEffect } from "react";
import { Gate } from "../../../components/ui";
import { currentLearner } from "../../../lib/demo";

type Msg = { role: "user" | "assistant"; content: string };

const STARTER: Msg = {
  role: "assistant",
  content:
    "Hi, I’m Mentor AI. I know your ELITES track and the E–S rank system. Tell me what you’re learning, where you’re stuck, or what you want to build—and I’ll give you a clear next step.",
};

const SUGGESTIONS = [
  "What should I learn next for my rank?",
  "How do I move from C to B rank?",
  "Review my approach to this React component",
  "Find a mentor for frontend",
];

function localReply(input: string): string {
  const q = input.toLowerCase();
  if (q.match(/start|begin|new|e rank/)) return "Start at E rank: pick one track, learn the foundations, and build one small thing every week. Tell me which track interests you and I’ll map your first 2 weeks.";
  if (q.match(/c.*b|rank up|next rank|move/)) return "Moving from C to B means you can build reliably.\n\n1. Ship 2–3 solid projects (not tutorials) with clean structure.\n2. Explain your decisions in a mentor review.\n3. Debug on your own first, then ask with what you tried.\n4. Stay consistent weekly.\n\nWhen you have a project you’re proud of, request a mentor review—that’s what triggers a rank-up conversation.";
  if (q.match(/mentor|human|book/)) return "I can help you find a mentor. Based on your Frontend track (C rank), I recommend Rank S mentors verified in React/Frontend.\n\nTop matches:\n- **Amara Osei (S, Frontend)** — clear UI feedback, 4.9 rating.\n- **Lina Park (S, Fullstack)** — great for product thinking, 5.0 rating.\n\nYou can book from the Mentors page. (Booking requires confirmation and payment via Paystack.)";
  if (q.match(/react|component|frontend/)) return "For a C-rank frontend learner, focus on clean component structure:\n- Keep components small and named by what they do.\n- Lift state only when two components truly share it.\n- Handle loading/empty/error states.\n- Make it accessible (labels, keyboard, contrast).\n\nPaste your code or describe the component and I’ll review your approach.";
  return "Good question. Break it into a small goal, solve the smallest version first, then grow it. Tell me your track and rank and I’ll give you a specific next step.";
}

export default function MentorAIPage() {
  const user = currentLearner;
  // Rank gate: D+ gets AI. E does not.
  const allowed = ["D", "C", "B", "A", "S"].includes(user.rank);

  const [messages, setMessages] = useState<Msg[]>([STARTER]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }); }, [messages, busy]);

  async function send(text: string) {
    const value = text.trim();
    if (!value || busy) return;
    const next: Msg = { role: "user", content: value };
    setMessages((m) => [...m, next]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/mentor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: value, history: messages.slice(-8), context: { rank: user.rank, track: user.stack } }) });
      const data = res.ok ? await res.json() : null;
      const reply = data?.reply?.trim() || localReply(value);
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch {
      await new Promise(r => setTimeout(r, 300));
      setMessages((m) => [...m, { role: "assistant", content: localReply(value) }]);
    } finally { setBusy(false); }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <p className="eyebrow">Mentor AI</p>
          <h1 className="page-title">Your learning companion.</h1>
          <p className="page-lead">Ask questions, get unstuck, and plan your next step. Mentor AI is tuned to the ELITES rank system.</p>
        </div>
      </div>

      {!allowed ? (
        <Gate minRank="D" currentRank={user.rank} title="Mentor AI unlocks at Rank D">
          <></>
        </Gate>
      ) : (
        <div className="mentor-layout" style={{padding:0}}>
          <div className="mentor-aside" style={{padding:0}}>
            <div className="panel panel-pad" style={{marginBottom:16}}>
              <p className="dash-card-label">Your context</p>
              <div className="panel-rows">
                <div className="panel-row"><span className="panel-row-label">Rank</span><span className="panel-row-value">{user.rank} ({(user.rank as string) === "S" ? "Advanced mode available" : "Guidance mode"})</span></div>
                <div className="panel-row"><span className="panel-row-label">Track</span><span className="panel-row-value">{user.stack}</span></div>
              </div>
            </div>
            <div className="panel panel-pad">
              <p className="dash-card-label">Try asking</p>
              <div className="suggestions">
                {SUGGESTIONS.map(s => <button key={s} type="button" className="suggestion" onClick={() => send(s)}>{s}</button>)}
              </div>
            </div>
          </div>
          <section className="mentor-chat" aria-label="Mentor AI chat">
            <div className="chat-window chat-window-full">
              <div className="chat-header">
                <div className="chat-header-left">
                  <span className="chat-bot-mark" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3v2M7 7h10a2 2 0 012 2v6a4 4 0 01-4 4H9a4 4 0 01-4-4V9a2 2 0 012-2z"/><path d="M9 11h.01M15 11h.01M9 15h6"/></svg></span>
                  <div><p className="chat-title">Mentor AI</p><p className="chat-status"><span className="status-dot" />Ready to help</p></div>
                </div>
                <span className="chat-rank">{user.rank} RANK</span>
              </div>
              <div className="chat-messages chat-messages-full" ref={listRef} aria-live="polite">
                {messages.map((m, i) => (
                  <div className={`msg ${m.role === "user" ? "msg-user" : "msg-bot"}`} key={i}>
                    {m.role === "assistant" && <p className="msg-bot-name">Mentor AI</p>}
                    {m.content.split("\n").map((line, j) => <p key={j} style={{margin:"0 0 6px 0"}}>{line}</p>)}
                  </div>
                ))}
                {busy && <div className="msg msg-bot"><p className="msg-bot-name">Mentor AI</p><p className="typing"><span/><span/><span/></p></div>}
              </div>
              <form className="chat-compose chat-compose-form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
                <label className="sr-only" htmlFor="mai">Ask Mentor AI</label>
                <input id="mai" className="chat-input" value={input} onChange={e => setInput(e.target.value)} placeholder="Ask about a concept, your rank, or what to learn next..." autoComplete="off" />
                <button className="chat-send-btn" type="submit" aria-label="Send" disabled={busy || !input.trim()}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
              </form>
            </div>
            <p className="chat-caption">Mentor AI gives guidance. Human mentors confirm rank-ups and review real projects.</p>
          </section>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useRef, useEffect } from "react";
import { SiteNav } from "../../components/site-nav";

type Msg = { role: "user" | "assistant"; content: string };

const STARTER: Msg = {
  role: "assistant",
  content:
    "Hi, I’m Mentor AI. I know the ELITES tracks and the E–S rank system. Tell me what you’re learning, where you’re stuck, or what you want to build—and I’ll give you a clear next step.",
};

const SUGGESTIONS = [
  "I'm new to tech. Where should I start?",
  "How do I move from C rank to B rank?",
  "Explain APIs like I'm a beginner",
  "What should I learn for frontend engineering?",
];

function buildReply(input: string): string {
  const q = input.toLowerCase();

  if (q.match(/start|begin|new|e rank|where.*(start|begin)/)) {
    return "Great place to be. At **E rank**, the goal is consistency and foundations.\n\nHere’s a solid start:\n1. **Pick one track** (Frontend, Backend, or Mobile) so your learning has a direction.\n2. **Learn the basics**: how the web works, HTML/CSS or programming fundamentals, and Git.\n3. **Build tiny things weekly** — a page, a script, a small app. Small projects beat long tutorials.\n4. **Log your progress** in the dashboard and ask for a mentor review when you feel ready.\n\nIf you tell me which track interests you, I’ll map your first 2 weeks.";
  }
  if (q.match(/c.*b|rank up|move.*rank|b rank|next rank/)) {
    return "Moving from **C to B** is about showing you can build reliably.\n\nFocus on these:\n- **Ship 2–3 solid projects** (not just tutorials) with clean structure and a README.\n- **Understand the “why.”** Be able to explain your code and tradeoffs to a mentor.\n- **Fix bugs on your own first.** Debug, read errors, then ask for help with what you tried.\n- **Consistency.** A steady weekly rhythm matters more than a single burst.\n\nAsk your mentor for a review when you have a project you’re proud of. That’s what triggers a rank-up conversation.";
  }
  if (q.match(/api|apis/)) {
    return "An **API** is a way for two pieces of software to talk to each other.\n\nThink of a restaurant:\n- **You (the app/frontend)** look at the menu and place an order.\n- **The waiter (the API)** carries your request to the kitchen and brings back the result.\n- **The kitchen (the server/backend)** does the work.\n\nIn practice, a frontend might call an API like `GET /courses` and get back a list of courses as JSON. You don’t need to know how the server stores them—you just use the clear interface.\n\nWant an example in JavaScript (fetch) or in Go?";
  }
  if (q.match(/frontend|front-end|react|css|html/)) {
    return "For **Frontend Engineering** (E → A), here’s a path that works:\n\n1. **Foundations (E–D):** HTML semantics, CSS layout (Flexbox/Grid), responsive design, Git.\n2. **JavaScript (D–C):** the language deeply—DOM, events, fetch, async/await.\n3. **React (C–B):** components, state, props, forms, routing.\n4. **Quality (B–A):** accessibility, performance, testing, and a polished capstone.\n\nThe key: build something real at every step. A small project you finish teaches more than a course you abandon.";
  }
  if (q.match(/backend|back-end|server|database|go|node/)) {
    return "For **Backend Engineering** (E → A), focus on this order:\n\n1. **Foundations (E–D):** one language well (Go, Node, or Python), Git, HTTP basics.\n2. **APIs & data (D–C):** build REST APIs, connect a database, model data clearly.\n3. **Real-world concerns (C–B):** auth, validation, errors, logging, testing.\n4. **Production (B–A):** deployment, performance, security basics, and a capstone service.\n\nBuild APIs that solve a real problem—even a simple one. That’s what mentors look for.";
  }
  if (q.match(/mentor ai|what can you do|help me/)) {
    return "I can help you:\n- **Understand concepts** in plain language (with examples).\n- **Plan your next step** based on your rank and track.\n- **Debug your thinking** when you’re stuck (tell me what you tried).\n- **Prepare for rank-up** by showing what “good” looks like.\n\nI’m here between mentor sessions. For personal feedback on your project, your human mentor is still the best call.";
  }
  if (q.match(/track|which track|choose/)) {
    return "A quick way to choose a track:\n- **Frontend** — you like building what people see and use (interfaces, UX).\n- **Backend** — you like logic, data, and how systems work behind the scenes.\n- **Fullstack** — you want to ship a whole product end to end.\n- **Mobile** — you want to build apps for phones.\n- **Data & AI** — you like Python, data, and building smart features.\n- **DevOps & Cloud** — you like reliability, deployment, and infrastructure.\n\nTell me what you enjoy (or what you’re curious about) and I’ll recommend one.";
  }

  return "That’s a good question. Here’s a practical way to think about it:\n\n- **Clarify the goal.** What are you trying to build or understand?\n- **Break it small.** Solve the smallest version first, then grow it.\n- **Check your level.** If you’re E–D, focus on fundamentals; if you’re C+, focus on building and reviewing real work.\n\nIf you share your track and your current rank, I can give you a more specific next step.";
}

export default function MentorPage() {
  const [messages, setMessages] = useState<Msg[]>([STARTER]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  async function send(text: string) {
    const value = text.trim();
    if (!value || busy) return;
    const userMsg: Msg = { role: "user", content: value };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setBusy(true);

    // Try the real AI endpoint; fall back to local guidance.
    try {
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: value, history: messages.slice(-8) }),
      });
      if (res.ok) {
        const data = await res.json();
        const reply = typeof data.reply === "string" && data.reply.trim() ? data.reply : buildReply(value);
        setMessages((m) => [...m, { role: "assistant", content: reply }]);
      } else {
        setMessages((m) => [...m, { role: "assistant", content: buildReply(value) }]);
      }
    } catch {
      // small delay so it feels natural
      await new Promise((r) => setTimeout(r, 350));
      setMessages((m) => [...m, { role: "assistant", content: buildReply(value) }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <SiteNav />
      <main className="mentor-page">
        <div className="wrap mentor-layout">
          <aside className="mentor-aside">
            <p className="eyebrow">Mentor AI</p>
            <h1 className="mentor-title">A mentor in your pocket.</h1>
            <p className="mentor-lead">
              Get clear explanations, next steps, and honest guidance based on the ELITES rank system.
              For project reviews, your human mentor has the final word.
            </p>

            <div className="mentor-aside-card">
              <p className="mentor-aside-label">Try asking</p>
              <div className="suggestions">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" className="suggestion" onClick={() => send(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="mentor-aside-card mentor-aside-note">
              <p className="mentor-aside-label">What Mentor AI knows</p>
              <ul className="mentor-knows">
                <li><span className="dot dot-blue" />ELITES tracks and modules</li>
                <li><span className="dot dot-green" />The E–S rank system</li>
                <li><span className="dot dot-purple" />How to get unstuck</li>
                <li><span className="dot dot-gold" />What to learn next</li>
              </ul>
            </div>
          </aside>

          <section className="mentor-chat" aria-label="Mentor AI chat">
            <div className="chat-window chat-window-full">
              <div className="chat-header">
                <div className="chat-header-left">
                  <span className="chat-bot-mark" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3v2M7 7h10a2 2 0 012 2v6a4 4 0 01-4 4H9a4 4 0 01-4-4V9a2 2 0 012-2z"/><path d="M9 11h.01M15 11h.01M9 15h6"/></svg>
                  </span>
                  <div>
                    <p className="chat-title">Mentor AI</p>
                    <p className="chat-status"><span className="status-dot" />Ready to help</p>
                  </div>
                </div>
                <span className="chat-rank">ELITES</span>
              </div>

              <div className="chat-messages chat-messages-full" ref={listRef} aria-live="polite">
                {messages.map((m, i) => (
                  <div className={`msg ${m.role === "user" ? "msg-user" : "msg-bot"}`} key={i}>
                    {m.role === "assistant" && <p className="msg-bot-name">Mentor AI</p>}
                    <MessageBody text={m.content} />
                  </div>
                ))}
                {busy && (
                  <div className="msg msg-bot">
                    <p className="msg-bot-name">Mentor AI</p>
                    <p className="typing"><span /><span /><span /></p>
                  </div>
                )}
              </div>

              <form
                className="chat-compose chat-compose-form"
                onSubmit={(e) => { e.preventDefault(); send(input); }}
              >
                <label className="sr-only" htmlFor="mentor-input">Ask Mentor AI</label>
                <input
                  id="mentor-input"
                  className="chat-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about a concept, your rank, or what to learn next..."
                  autoComplete="off"
                />
                <button className="chat-send-btn" type="submit" aria-label="Send message" disabled={busy || !input.trim()}>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
                </button>
              </form>
            </div>
            <p className="chat-caption">Mentor AI gives guidance. Your mentor confirms rank-ups and reviews real projects.</p>
          </section>
        </div>
      </main>
    </>
  );
}

function MessageBody({ text }: { text: string }) {
  // Render simple bold + line breaks + lists
  const lines = text.split("\n");
  const blocks: any[] = [];
  let list: string[] = [];

  const flushList = (key: string) => {
    if (!list.length) return;
    blocks.push(
      <ol className="chat-list" key={key}>
        {list.map((item, i) => <li key={i}><Inline text={item.replace(/^\d+\.\s*/, "").replace(/^-\s*/, "")} /></li>)}
      </ol>
    );
    list = [];
  };

  lines.forEach((line, idx) => {
    const li = line.match(/^(\d+\.|-)\s+(.*)/);
    if (li) { list.push(line); return; }
    flushList(`l-${idx}`);
    if (!line.trim()) { blocks.push(<div key={`br-${idx}`} style={{ height: 8 }} />); return; }
    blocks.push(<p key={idx} style={{ margin: "0 0 6px 0" }}><Inline text={line} /></p>);
  });
  flushList("l-end");
  return <>{blocks}</>;
}

function Inline({ text }: { text: string }) {
  // **bold** and `code`
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return <>
    {parts.map((p, i) => {
      if (p.startsWith("**") && p.endsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
      if (p.startsWith("`") && p.endsWith("`")) return <code key={i}>{p.slice(1, -1)}</code>;
      return <span key={i}>{p}</span>;
    })}
  </>;
}

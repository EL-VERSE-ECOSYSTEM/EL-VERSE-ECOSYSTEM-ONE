import { NextResponse } from "next/server";

export const runtime = "nodejs";

const RANKS = `ELITES rank system (lowest to highest): E (New learner, foundations), D (Beginner+, basics and consistency), C (Intermediate, builds with guidance), B (Proficient, real projects), A (Advanced, solves hard problems, mentors others), S (Top performer, professional standard, leads and ships).`;
const TRACKS = `Tracks: Frontend Engineering (E-A, 16w, HTML/CSS/JS/React), Backend Engineering (E-A, 18w, APIs/databases/auth), Fullstack Builder (D-S, 24w, end-to-end), Mobile Development (E-A, 16w), Data & AI Foundations (D-S, 20w, Python/ML/LLMs), DevOps & Cloud (C-S, 14w, Linux/CI-CD/containers/cloud).`;
const SYSTEM = `You are Mentor AI, the learning companion for ELITES, a tech academy. ${RANKS} ${TRACKS}
Your job: help learners understand concepts, get unstuck, choose a track, and plan how to rank up. Be warm, clear, practical, and honest. Give concrete next steps. Keep answers focused and readable. Do not invent fake statistics, prices, or guarantees. When asked about rank-ups, emphasize real projects, mentor review, and consistency.`;

function localReply(message: string): string {
  const q = message.toLowerCase();
  if (q.match(/start|begin|new|e rank/)) return "Start at E rank: pick one track, learn the foundations, and build one small thing every week. Consistency beats speed. Tell me which track interests you and I’ll map your first two weeks.";
  if (q.match(/rank|c to b|promot/)) return "To move up a rank, ship real projects, explain your decisions, and show consistency. Ask a mentor for a review when you have work you’re proud of — rank-ups come from demonstrated skill.";
  if (q.match(/frontend/)) return "Frontend path: HTML/CSS foundations → JavaScript → React → accessibility/performance/testing. Build something real at every step.";
  if (q.match(/backend/)) return "Backend path: one language well → APIs & databases → auth/validation/testing → deployment. Build small services that solve real problems.";
  return "Good question. Break it into a small goal, take the next concrete step, and build something real. Tell me your track and rank for a specific plan.";
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const message = String(body?.message || "").slice(0, 2000);
    const history = Array.isArray(body?.history) ? body.history.slice(-8) : [];
    if (!message) return NextResponse.json({ reply: "Tell me what you want to learn, and I’ll help." });

    const apiKey = process.env.OPENAI_API_KEY;
    const model = process.env.MENTOR_AI_MODEL || "gpt-4o-mini";

    if (apiKey) {
      const messages = [
        { role: "system", content: SYSTEM },
        ...history
          .filter((m: any) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
          .map((m: any) => ({ role: m.role, content: m.content.slice(0, 2000) })),
        { role: "user", content: message },
      ];

      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ model, messages, temperature: 0.4, max_tokens: 500 }),
      });

      if (res.ok) {
        const data = await res.json();
        const reply = data?.choices?.[0]?.message?.content?.trim();
        if (reply) return NextResponse.json({ reply, source: "model" });
      }
    }

    return NextResponse.json({ reply: localReply(message), source: "local" });
  } catch {
    return NextResponse.json({ reply: "I'm here. Ask me about a track, a concept, or how to rank up.", source: "fallback" });
  }
}

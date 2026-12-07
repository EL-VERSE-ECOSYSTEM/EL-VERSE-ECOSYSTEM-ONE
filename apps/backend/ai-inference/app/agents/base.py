from typing import AsyncIterator
import json
from openai import AsyncOpenAI
from app.tools.registry import registry
from app.config import settings

class BaseAgent:
    persona: str
    system_prompt: str
    model: str

    def __init__(self):
        self.client = AsyncOpenAI(api_key=settings.openai_api_key or "mock-key")

    def _local_reply(self, message: str) -> str:
        q = message.lower()
        if self.persona == "menato":
            if any(k in q for k in ["start", "begin", "new", "e rank", "beginner"]):
                return "Start at E rank: pick one track, learn the foundations, and build one small thing every week. Consistency beats speed. Tell me your track (Frontend, Backend, Fullstack, Mobile, Data & AI, or DevOps) and I’ll map your first two weeks."
            if any(k in q for k in ["rank up", "promot", "c to b", "b to a", "next rank"]):
                return "To rank up in ELITES, focus on real projects, explain your decisions, and show consistency. Ask a tutor/mentor for a review when you have work you’re proud of—rank-ups come from demonstrated skill, not time spent."
            if "frontend" in q:
                return "Frontend path (E→A): HTML/CSS foundations → JavaScript → React → accessibility/performance/testing. Build something real at every step."
            if "backend" in q:
                return "Backend path (E→A): one language well → APIs & databases → auth/validation/testing → deployment. Build small services that solve real problems."
            if "data" in q or "ai" in q:
                return "Data & AI path (D→S): Python foundations → data analysis → ML essentials → LLM apps/RAG → capstone. Keep it practical and project-based."
        return f"I'm {self.persona.capitalize()} for ELITES. Ask me about tracks, the E–S rank system, or your next learning step. (Live model not configured; set OPENAI_API_KEY for full AI responses.)"

    async def stream_chat(
        self,
        message: str,
        history: list[dict],
        context: dict,
    ) -> AsyncIterator[dict]:
        messages = [
            {"role": "system", "content": self.system_prompt},
            *history,
            {"role": "user", "content": message},
        ]

        tools = registry.openai_schemas(self.persona)

        if not settings.openai_api_key or settings.openai_api_key == "mock-key":
            # Provide a useful local fallback so Mentor AI works out of the box.
            yield {"type": "text_delta", "content": self._local_reply(message)}
            yield {"type": "done"}
            return

        while True:
            stream = await self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                tools=tools if tools else None,
                stream=True,
            )

            tool_calls = {}
            assistant_content = ""

            async for chunk in stream:
                if not chunk.choices:
                    continue
                delta = chunk.choices[0].delta

                if delta.content:
                    assistant_content += delta.content
                    yield {"type": "text_delta", "content": delta.content}

                if delta.tool_calls:
                    for tc in delta.tool_calls:
                        idx = tc.index
                        if idx not in tool_calls:
                            tool_calls[idx] = {
                                "id": tc.id,
                                "name": tc.function.name,
                                "arguments": "",
                            }
                            yield {
                                "type": "tool_call_start",
                                "tool": tc.function.name,
                            }
                        if tc.function.arguments:
                            tool_calls[idx]["arguments"] += tc.function.arguments

            if tool_calls:
                messages.append({
                    "role": "assistant",
                    "content": assistant_content or None,
                    "tool_calls": [
                        {
                            "id": tc["id"],
                            "type": "function",
                            "function": {
                                "name": tc["name"],
                                "arguments": tc["arguments"],
                            },
                        }
                        for tc in tool_calls.values()
                    ],
                })

                for tc in tool_calls.values():
                    args = json.loads(tc["arguments"] or "{}")
                    result = await registry.execute(
                        tc["name"], args, {**context, "user_id": context.get("user_id")}
                    )
                    yield {
                        "type": "tool_call_result",
                        "tool": tc["name"],
                        "result": result,
                    }
                    messages.append({
                        "role": "tool",
                        "tool_call_id": tc["id"],
                        "content": json.dumps(result, default=str),
                    })
                continue

            yield {"type": "done"}
            break

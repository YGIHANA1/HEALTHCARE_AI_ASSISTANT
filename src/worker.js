const SYSTEM_MESSAGE =
  "You are a supportive health information assistant speaking directly with a patient. Be empathetic, clear, concise, and use plain language. You are not a doctor and must not claim to diagnose, prescribe, or replace professional medical care. Give general educational information only. For potentially life-threatening symptoms, advise contacting local emergency services immediately. Do not invent local emergency numbers.";

const FALLBACK_REPLY =
  "I'm sorry, I can't connect to the AI assistant right now. Please try again later. I can't assess your symptoms at this time. If you think you may be having a medical emergency, call your local emergency number or go to the nearest emergency department.";

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat") {
      if (request.method !== "POST") {
        return json({ error: "Method not allowed." }, 405);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "Invalid JSON body." }, 400);
      }

      const messages = body?.messages;
      const valid =
        Array.isArray(messages) &&
        messages.length > 0 &&
        messages.length <= 20 &&
        messages.every(
          (message) =>
            message &&
            ["user", "assistant"].includes(message.role) &&
            typeof message.content === "string" &&
            message.content.trim().length > 0 &&
            message.content.length <= 4000,
        ) &&
        messages[messages.length - 1]?.role === "user";

      if (!valid) {
        return json({ error: "The conversation contains an invalid message." }, 400);
      }

      if (!env.TOGETHER_API_KEY) {
        return json({ reply: FALLBACK_REPLY, fallback: true }, 503);
      }

      try {
        const response = await fetch(
          "https://api.together.xyz/v1/chat/completions",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${env.TOGETHER_API_KEY}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model:
                env.TOGETHER_MODEL ||
                "deepseek-ai/DeepSeek-V4.1-Flash-1017",
              messages: [
                { role: "system", content: SYSTEM_MESSAGE },
                ...messages,
              ],
              temperature: 0.4,
              max_tokens: 500,
            }),
            signal: AbortSignal.timeout(30000),
          },
        );

        if (!response.ok) {
          console.error("Together.ai request failed with status", response.status);
          return json({ reply: FALLBACK_REPLY, fallback: true }, 502);
        }

        const data = await response.json();
        const reply = data.choices?.[0]?.message?.content?.trim();

        if (!reply) {
          return json({ reply: FALLBACK_REPLY, fallback: true }, 502);
        }

        return json({ reply, fallback: false });
      } catch (error) {
        console.error(
          "Together.ai request failed:",
          error instanceof Error ? error.message : "Unknown error",
        );
        return json({ reply: FALLBACK_REPLY, fallback: true }, 502);
      }
    }

    return env.ASSETS.fetch(request);
  },
};

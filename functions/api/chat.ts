interface Env { TOGETHER_API_KEY?: string; TOGETHER_MODEL?: string }
const FALLBACK_REPLY = "I'm sorry, I can't connect to the AI assistant right now. Please try again in a little while. I can't assess your symptoms at this time. If you think you may be having a medical emergency, call your local emergency number or go to the nearest emergency department. For non-emergency concerns, contact a qualified healthcare professional.";
const SYSTEM_MESSAGE = `You are a supportive health information assistant speaking directly with a patient. Be empathetic, clear, concise, and use plain language. You are not a doctor and must not claim to diagnose, prescribe, or replace professional medical care. Give general educational information only, ask clarifying questions when useful, and encourage the patient to consult a qualified healthcare professional for personal medical decisions. If the user describes potentially life-threatening symptoms, advise them to contact local emergency services immediately. Do not invent local emergency numbers. Do not request identifying information.`;
export const onRequestPost: PagesFunction<Env> = async (context) => {
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  let body: { messages?: unknown }; try { body = await context.request.json() as { messages?: unknown }; }
  catch { return Response.json({ error: 'Invalid JSON body.' }, { status: 400, headers }); }
  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 20) return Response.json({ error: 'Please provide a conversation with up to 20 messages.' }, { status: 400, headers });
  const valid = messages.every((m: unknown) => { if (!m || typeof m !== 'object') return false; const x = m as { role?: unknown; content?: unknown }; return ['user','assistant'].includes(String(x.role)) && typeof x.content === 'string' && x.content.trim().length > 0 && x.content.length <= 4000; });
  const last = messages[messages.length - 1] as { role?: unknown };
  if (!valid || last?.role !== 'user') return Response.json({ error: 'The conversation contains an invalid message.' }, { status: 400, headers });
  const apiKey = context.env.TOGETHER_API_KEY;
  if (!apiKey) return Response.json({ reply: FALLBACK_REPLY, fallback: true }, { headers });
  try {
    const response = await fetch('https://api.together.xyz/v1/chat/completions', { method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: context.env.TOGETHER_MODEL || 'deepseek-ai/DeepSeek-V4.1-Flash-1017', messages: [{ role: 'system', content: SYSTEM_MESSAGE }, ...messages], stream: false, temperature: 0.4, max_tokens: 500 }), signal: AbortSignal.timeout(30000) });
    if (!response.ok) return Response.json({ reply: FALLBACK_REPLY, fallback: true }, { headers });
    const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> }; const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) throw new Error('Empty model response'); return Response.json({ reply, fallback: false }, { headers });
  } catch (error) { console.error('Patient chat request failed:', error instanceof Error ? error.message : 'Unknown error'); return Response.json({ reply: FALLBACK_REPLY, fallback: true }, { headers }); }
};

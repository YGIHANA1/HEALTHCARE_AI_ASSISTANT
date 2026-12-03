import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 3000);
const model = process.env.TOGETHER_MODEL || 'deepseek-ai/DeepSeek-V4.1-Flash-1017';

app.use(cors());
app.use(express.json({ limit: '32kb' }));

const FALLBACK_REPLY = "I'm sorry, I can't connect to the AI assistant right now. Please try again in a little while. I can't assess your symptoms at this time. If you think you may be having a medical emergency, call your local emergency number or go to the nearest emergency department. For non-emergency concerns, contact a qualified healthcare professional.";
const SYSTEM_MESSAGE = `You are a supportive health information assistant speaking directly with a patient. Be empathetic, clear, concise, and use plain language. You are not a doctor and must not claim to diagnose, prescribe, or replace professional medical care. Give general educational information only, ask clarifying questions when useful, and encourage the patient to consult a qualified healthcare professional for personal medical decisions. If the user describes potentially life-threatening symptoms (such as severe trouble breathing, chest pain, signs of stroke, severe bleeding, loss of consciousness, or imminent self-harm), advise them to contact local emergency services immediately. Do not invent local emergency numbers. Do not request identifying information.`;

app.post('/api/chat', async (req, res) => {
  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 20) {
    return res.status(400).json({ error: 'Please provide a conversation with up to 20 messages.' });
  }

  const validMessages = messages.every((message) =>
    message && ['user', 'assistant'].includes(message.role) &&
    typeof message.content === 'string' && message.content.trim().length > 0 &&
    message.content.length <= 4000
  );
  if (!validMessages || messages[messages.length - 1]?.role !== 'user') {
    return res.status(400).json({ error: 'The conversation contains an invalid message.' });
  }

  if (!process.env.TOGETHER_API_KEY) {
    console.error('TOGETHER_API_KEY is not configured.');
    return res.json({ reply: FALLBACK_REPLY, fallback: true });
  }

  try {
    const response = await fetch('https://api.together.xyz/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.TOGETHER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: SYSTEM_MESSAGE }, ...messages],
        stream: false,
        temperature: 0.4,
        max_tokens: 500,
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      console.error(`Together API returned HTTP ${response.status}.`);
      return res.json({ reply: FALLBACK_REPLY, fallback: true });
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) throw new Error('Empty model response');
    return res.json({ reply, fallback: false });
  } catch (error) {
    console.error('Patient chat request failed:', error instanceof Error ? error.message : 'Unknown error');
    return res.json({ reply: FALLBACK_REPLY, fallback: true });
  }
});

app.listen(port, () => {
  console.log(`Healthcare chat API listening on http://localhost:${port}`);
});

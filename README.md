# 🧠 Healthcare AI Assistant

A React and Express application for patient-facing health information. The chat experience uses Together.ai's DeepSeek model to provide general, conversational health guidance. It is not a diagnostic tool or a substitute for qualified medical care.

## Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Chat API: Express on Node.js
- LLM: Together.ai Chat Completions (default model: `deepseek-ai/DeepSeek-V4.1-Flash-1017`)

## Run locally

Requires Node.js 18 or newer. Copy `.env.example` to `.env` and set your Together.ai API key. Keep the key on the server; do not use a `VITE_` prefix for it.

```bash
cp .env.example .env
# Edit .env and set TOGETHER_API_KEY
npm install
npm run server
```

In another terminal, run the web app:

```bash
npm run dev
```

The chat API listens on `http://127.0.0.1:3000`. Set `VITE_API_URL` in `.env` if the API is hosted at a different origin. The model can be changed with `TOGETHER_MODEL`.

If the API key is missing or Together.ai is unavailable, the chat returns a fixed safety fallback and advises patients to seek professional or emergency care as appropriate. Do not treat generated responses as medical diagnoses.

The legacy Python endpoint in `server/healthcare_server.py` remains in the repository, but the current chat UI uses the Express endpoint at `POST /api/chat`.

# Healthcare AI Assistant

React and Cloudflare Pages application for patient-facing health information using Together.ai.

## Cloudflare setup

In **Workers & Pages → healthcare-ai-assistant → Settings → Environment variables**, add:

- `TOGETHER_API_KEY` — secret
- `TOGETHER_MODEL` — optional, default `deepseek-ai/DeepSeek-V4.1-Flash-1017`

Build settings:

- Build command: `npm run build`
- Build output directory: `dist`
- Deploy command: leave empty

The chat endpoint is `POST /api/chat`, implemented in `functions/api/chat.ts`. Missing or failed AI responses use a fixed safety fallback. Never put the API key in a `VITE_` variable.

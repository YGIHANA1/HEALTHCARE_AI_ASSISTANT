# Healthcare AI Assistant

React and Cloudflare Worker application for patient-facing health information using Together.ai.

## Cloudflare deployment

This repository uses a Cloudflare Worker with static assets and a `/api/chat` route. In the Cloudflare dashboard under **Workers & Pages → healthcare-ai-assistant → Settings → Builds**, configure:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Root directory: `/`

The repository's `wrangler.jsonc` configures the Worker entry point and `dist` static assets. The Worker handles `POST /api/chat` and serves the frontend assets; `/api/*` requests run through the Worker first.

Under **Settings → Variables and Secrets**, add `TOGETHER_API_KEY` as an encrypted secret for Production (and Preview if desired). `TOGETHER_MODEL` is optional and defaults to `deepseek-ai/DeepSeek-V4.1-Flash-1017`. Do not expose the API key with a `VITE_` prefix. Leave `VITE_API_URL` unset or empty; the frontend calls `/api/chat` on the same domain.

The chat route returns a fixed safety fallback if the key is missing or Together.ai is unavailable. It provides general health information and is not a substitute for professional medical care.

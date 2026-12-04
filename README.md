# Healthcare AI Assistant

React and Cloudflare Pages application for patient-facing health information using Together.ai.

## Cloudflare Pages setup

Configure the Pages project in **Workers & Pages → healthcare-ai-assistant → Settings → Builds & deployments**:

- Build command: `npm run build`
- Build output directory: `dist`
- Deploy command: leave empty (Pages deploys the build output and Functions automatically)

Under **Settings → Variables and Secrets**, add `TOGETHER_API_KEY` as an encrypted secret for Production (and Preview if desired). `TOGETHER_MODEL` is optional and defaults to `deepseek-ai/DeepSeek-V4.1-Flash-1017`. Do not expose the API key with a `VITE_` prefix.

The chat endpoint is `POST /api/chat`, implemented in `functions/api/chat.ts`. It returns a fixed safety fallback if the key is missing or Together.ai is unavailable. The frontend calls the same-domain `/api/chat` endpoint by default, so leave `VITE_API_URL` unset or empty for Pages.

The Pages project does not need Wrangler or `@cloudflare/workers-types` as npm dependencies for its dashboard build/deployment; Pages discovers and deploys the `functions/` directory alongside `dist`.

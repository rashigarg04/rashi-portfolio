# Rashi Garg — Portfolio

Full-stack portfolio built with React, TypeScript, Vite, Framer Motion, and an Express API powering the **RASHI AI** assistant and contact endpoint.

## Run locally

```bash
npm install
cp .env.example .env     # optional: add Groq/Gemini/Resend keys
npm run dev              # web: http://localhost:5173, API: :8787
```

## Environment variables

- `AI_PROVIDER`: `groq` or `gemini` (if API key is omitted, RASHI AI runs in built-in Quick Q&A mode).
- `GROQ_API_KEY` / `GEMINI_API_KEY`: server-side LLM API key.
- `ALLOWED_ORIGIN`: comma-separated allowed frontend origins for CORS in production (e.g. `https://your-site.vercel.app`).
- `RATE_LIMIT_MAX`: max `/api/chat` requests per 15-minute window per IP (default `30`).
- `RESEND_API_KEY` / `CONTACT_TO_EMAIL`: optional direct email delivery for `/api/contact`; falls back to `mailto:` when unset.

## Single source of truth

Edit `shared/profile.json` to update both the portfolio UI (`src/data.ts`) and the `RASHI AI` assistant (`server/index.js`).

## Deploy

- **API (Render / Railway):** Web Service from `rashi-portfolio`, build `npm install`, start `npm start`, set env vars from `.env.example`.
- **Frontend (Vercel):** Vite preset (`npm run build`, output `dist`) with `/api/*` rewrite pointing to your API URL.

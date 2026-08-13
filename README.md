# OpenRelay Chat

Cursor-first multi-model chat UI. Talks to a local [OmniRoute](https://omniroute.online/) gateway when available; otherwise runs **demo failover** so you can verify continuity UX without keys.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## OmniRoute (optional)

```bash
npm install -g omniroute
omniroute
```

Then connect free providers in the OmniRoute dashboard and set `.env.local`:

```env
OMNIROUTE_BASE_URL=http://127.0.0.1:20128/v1
OMNIROUTE_API_KEY=   # dashboard key if required
OMNIROUTE_MODEL=auto
```

## Stack

- Next.js (App Router) + TypeScript
- `/api/chat` → OmniRoute OpenAI-compatible API
- `/api/health` → gateway probe
- Demo mode simulates free-tier model switches when OmniRoute is offline

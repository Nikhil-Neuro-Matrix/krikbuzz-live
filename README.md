# Krikbuzz Live
Real-time cricket match centre with a looping demo match (fictional players).

## Setup (Node 20 or 22)
1. `cd server && cp .env.example .env`, fill it in, then `npm install && npm run dev`
2. `cd client && cp .env.example .env && npm install && npm run dev`
3. Open http://localhost:5173. Tests: `cd server && npm test`

## Test logins
- Admin: value of ADMIN_EMAIL / ADMIN_PASSWORD (add the live test login here)
- Fan: sign up in the app

## Feature status
Done: M1-M6, G2. Not done: G1 (Redis), bonus items. AI paths need GEMINI_API_KEY.

## Deploy
Render (root `server`): `npm install`, `npm start`; set the env vars, CLIENT_URL, and DB_PATH on a persistent disk.
Vercel (root `client`): set VITE_API_URL (https://HOST/api) and VITE_SOCKET_URL (https://HOST).

## AI usage log
- Claude (Anthropic): login and dashboard animations, raw WebSocket hub, simulator loop and player data, AI guardrails, tests, README and ARCHITECTURE drafts.
- Add here: other tools used, and what you wrote or changed yourself.

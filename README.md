# Krikbuzz Live
Real-time cricket match centre with a looping demo match (fictional players).

## Live demo
- Website: https://krikbuzz-live-two-phi.vercel.app
- API: https://krikbuzz-live-8e5f.onrender.com

## Test login
- Admin: nikhil@cricbuzz.com/nikhil@111
- Fan: use Sign up

## Setup (Node 22)
1. `cd server`, copy `.env.example` to `.env`, fill it in, then `npm install` and `npm run dev`
2. `cd client`, copy `.env.example` to `.env`, then `npm install` and `npm run dev`
3. Open http://localhost:5173. Tests: `cd server && npm test`

## Feature status
Done: M1-M7, G2. Not done: G1 (Redis), bonus items.

## Known limits
- Free hosting: the server sleeps when idle and SQLite data resets on restart.
- Free Gemini quota: AI features can be unavailable when the limit is reached.
- CORS is open to all origins.

## AI usage log
- Claude (Anthropic): wrote most of the upgrade code, tests and docs, and helped with deployment steps.
- Me: GitHub setup, deployment on Render and Vercel, environment variables, manual testing.

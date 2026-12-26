# Architecture
```mermaid
flowchart LR
  F[React client] -- REST --> A[Express API]
  F <-- "/ws" --> H[WebSocket hub]
  S[Ball simulator] --> D[(SQLite)]
  S --> H
  A --> D
  S & A --> G[Gemini]
```
## Data model
users(role) · matches · balls(seq, cycle, innings, over, batter, bowler, commentary) · predictions(unique per user, cycle, innings, over) · chat

## Decisions
- `seq` is a global increasing integer. A client reconnects with `since=seq`; replay runs synchronously before the socket joins live fan-out, so order is kept.
- Predictions close when the first delivery of an over is stored.
- AI never blocks the feed: a plain line is stored and sent first, AI text follows.
- Grounding: common stats come from SQL; AI replies with a number absent from the data are rejected.

## Trade-offs and limits
- One instance, SQLite, in-memory chat limiter. No Redis.
- The number check does not prove a number is attached to the right player.
- Free LLM quota cannot cover every ball; plain lines are used when it runs out, and chat returns 503 if moderation is unavailable.
- At 100,000 fans, single-process fan-out breaks first: add Redis pub/sub, several hub instances and Postgres.

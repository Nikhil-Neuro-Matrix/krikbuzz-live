# Architecture
```mermaid
flowchart LR
  F[React client] -- REST --> A[Express API]
  F <-- "/ws" --> H[WebSocket hub]
  S[Ball simulator] --> D[(SQLite)]
  S --> H
  A --> D
  S --> G[Gemini]
  A --> G
```
## Data model
- users (name, email, password hash, role)
- matches
- balls (seq, cycle, innings, over, batter, bowler, commentary)
- predictions (one per user, cycle, innings and over)
- chat

## Decisions
- `seq` is an increasing integer. A client reconnects with `since=seq` and gets missed balls before live ones.
- Predictions close when the first delivery of an over is stored.
- AI never blocks the live feed. Commentary is generated in batches of 6 balls.
- Common stats come from SQL. AI replies with numbers absent from the data are rejected.

## Trade-offs and limits
- One server instance with SQLite; no Redis.
- The number check does not prove a number belongs to the right player.
- Free AI quota can run out; chat then returns 503.
- At 100,000 fans, single-server fan-out breaks first.

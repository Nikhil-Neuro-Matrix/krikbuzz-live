import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import WebSocket from "ws";
const port = 5199, url = `http://localhost:${port}/api`;
let server, token;
const call = (path, body) => fetch(url + path, { method: body ? "POST" : "GET", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: body && JSON.stringify(body) });
const collect = (since, n) => new Promise(res => {
  const ws = new WebSocket(`ws://localhost:${port}/ws?matchId=demo&since=${since}`), got = [];
  ws.on("message", d => { const m = JSON.parse(d); if (m.type === "ball") got.push(m.seq); if (got.length === n) { ws.close(); res(got); } });
});
before(async () => {
  server = spawn("node", ["src/server.js"], { env: { ...process.env, PORT: port, BALL_MS: "200", JWT_SECRET: "test", GEMINI_API_KEY: "", DB_PATH: `${tmpdir()}/kb-${Date.now()}.db` } });
  await new Promise(r => server.stdout.once("data", r));
});
after(() => server.kill());
test("health", async () => assert.deepEqual(await (await call("/health")).json(), { status: "ok" }));
test("signup, roles and prediction rules", async () => {
  const data = await (await call("/auth/signup", { email: "a@b.co", password: "password123", name: "Fan" })).json();
  token = data.token;
  assert.equal(data.user.role, "fan");
  assert.equal((await call("/matches/demo/simulate", {})).status, 403);
  const { window } = await (await call("/matches/demo/score")).json();
  const body = { innings: window.innings, over: window.over, bucket: "0-5" };
  assert.equal((await call("/matches/demo/predictions", body)).status, 201);
  assert.equal((await call("/matches/demo/predictions", body)).status, 409);
});
test("50 clients get the same balls, replayed in order then live", async () => {
  const all = await Promise.all(Array.from({ length: 50 }, () => collect(0, 8)));
  for (const seqs of all) assert.deepEqual(seqs, [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(await collect(5, 3), [6, 7, 8]);
});
test("ask answers from data and refuses the rest", async () => {
  const ask = async question => (await (await call("/matches/demo/ask", { question })).json()).answer;
  assert.match(await ask("who is the top scorer?"), /top scorer with \d+ runs/);
  assert.match(await ask("what will the weather be?"), /cannot answer/);
});

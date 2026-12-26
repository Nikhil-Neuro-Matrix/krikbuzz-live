const base = (import.meta.env.VITE_SOCKET_URL || "http://localhost:5000").replace(/^http/, "ws").replace(/\/$/, "");
// reconnects with the last seq seen, so only missed balls are replayed
export function connectMatch(getSince, { onOpen, onClose, onMessage }) {
  let ws, timer, stopped = false, wait = 500;
  const open = () => {
    ws = new WebSocket(`${base}/ws?matchId=demo&since=${getSince()}`);
    ws.onopen = () => { wait = 500; onOpen(); };
    ws.onmessage = e => onMessage(JSON.parse(e.data));
    ws.onclose = () => { if (stopped) return; onClose(); timer = setTimeout(open, wait); wait = Math.min(wait * 2, 8000); };
  };
  open();
  return () => { stopped = true; clearTimeout(timer); ws.close(); };
}

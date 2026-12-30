const http = require("http");

const TARGETS = [
  { name: "zenith worker", url: "https://zenith-studio-pulsar.dust-canvas.workers.dev/api/health" },
  { name: "plugin file", url: "https://zenith-studio-pulsar.dust-canvas.workers.dev/zenith-plugin.rbxmx" }
];

async function check(t) {
  const s = Date.now();
  try {
    const r = await fetch(t.url, { method: "GET" });
    return { name: t.name, ok: r.ok, status: r.status, ms: Date.now() - s };
  } catch (e) {
    return { name: t.name, ok: false, status: 0, ms: Date.now() - s };
  }
}

const server = http.createServer(async (req, res) => {
  const results = await Promise.all(TARGETS.map(check));
  if (req.url === "/api/status") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ checkedAt: new Date().toISOString(), results }));
    return;
  }
  const rows = results
    .map(
      (r) =>
        `<div class="row"><span class="${r.ok ? "ok" : "bad"}">${r.ok ? "UP" : "DOWN"}</span><b>${r.name}</b><span>${r.status} · ${r.ms} ms</span></div>`
    )
    .join("");
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(
    `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="refresh" content="60"><title>zenith status</title><style>body{margin:0;background:#0b1020;color:#eef1ff;font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh}.card{background:#141a33;padding:32px 40px;border-radius:18px;min-width:420px}h1{margin:0 0 4px;font-size:22px}.sub{color:#8f97b8;font-size:13px;margin-bottom:20px}.row{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid #232b4d;font-size:14px}.ok{color:#0b1020;background:#ff4f9a;border-radius:999px;padding:2px 10px;font-size:11px;font-weight:700}.bad{color:#fff;background:#475069;border-radius:999px;padding:2px 10px;font-size:11px;font-weight:700}.row b{flex:1}.row span:last-child{color:#8f97b8}</style></head><body><div class="card"><h1>zenith status</h1><div class="sub">by neo labs · checked ${new Date().toUTCString()}</div>${rows}</div></body></html>`
  );
});

const port = process.env.PORT || 10000;
server.listen(port, () => console.log("listening " + port));

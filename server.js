import express from "express";
import dotenv from "dotenv";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.BACBO_API_KEY;
const API_BASE = "https://api.lynxmetrics.com/v1/bacbo-live";

app.use(express.static("public", { extensions: ["html"] }));

app.get("/api/status", async (_req, res) => {
  if (!API_KEY) return res.status(503).json({ ok: false, error: "Falta configurar BACBO_API_KEY no servidor." });
  try {
    const upstream = await fetch(`${API_BASE}/latest`, {
      headers: { "x-api-key": API_KEY },
      signal: AbortSignal.timeout(12000)
    });
    const body = await upstream.text();
    res.status(upstream.status).type("application/json").send(body);
  } catch (err) {
    res.status(502).json({ ok: false, error: "Não foi possível contactar o fornecedor de dados." });
  }
});

app.get("/api/stream", async (req, res) => {
  if (!API_KEY) return res.status(503).end("Falta configurar a chave API no servidor.");
  const controller = new AbortController();
  res.on("close", () => controller.abort());

  try {
    const headers = {
      "x-api-key": API_KEY,
      "accept": "text/event-stream"
    };
    const lastId = req.get("last-event-id");
    if (lastId) headers["last-event-id"] = lastId;

    const upstream = await fetch(`${API_BASE}/stream?corrections=1`, {
      headers,
      signal: controller.signal
    });

    if (!upstream.ok || !upstream.body) {
      const message = await upstream.text().catch(() => "Erro no fornecedor.");
      if (!res.headersSent) res.status(upstream.status || 502).json({ error: message });
      return;
    }

    res.status(200);
    res.set({
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no"
    });
    res.flushHeaders?.();

    const reader = upstream.body.getReader();
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done || controller.signal.aborted) break;
        if (!res.write(Buffer.from(value))) {
          await new Promise(resolve => res.once("drain", resolve));
        }
      }
    } finally {
      reader.releaseLock();
      if (!res.writableEnded) res.end();
    }
  } catch (err) {
    if (!controller.signal.aborted && !res.headersSent) {
      res.status(502).json({ error: "Falha na ligação ao stream Bac Bo." });
    } else if (!res.writableEnded) {
      res.end();
    }
  }
});

app.get("/health", (_req, res) => res.json({ ok: true, apiKeyConfigured: Boolean(API_KEY) }));

app.listen(PORT, () => {
  console.log(`BAC BO AI Live a correr na porta ${PORT}`);
  if (!API_KEY) console.warn("Configure BACBO_API_KEY no ambiente do servidor.");
});

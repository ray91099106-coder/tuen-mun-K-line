import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // KMB Proxy
  app.get("/api/bus/kmb/:stopId", async (req, res) => {
    try {
      const response = await fetch(`https://data.etabus.gov.hk/v1/transport/kmb/stop-eta/${req.params.stopId}`);
      const data = await response.json();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch KMB data" });
    }
  });

  // MTRB Proxy
  app.post("/api/bus/mtrb", async (req, res) => {
    try {
      const response = await fetch("https://rt.data.gov.hk/v1/transport/mtr/bus/getSchedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req.body),
      });
      const data = await response.json();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch MTRB data" });
    }
  });

  // CTB Proxy
  app.get("/api/bus/ctb/:stopId/:route", async (req, res) => {
    try {
      const response = await fetch(`https://rt.data.gov.hk/v1/transport/citybus-nwfb/eta/CTB/${req.params.stopId}/${req.params.route}`);
      const data = await response.json();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch CTB data" });
    }
  });

  // GMB Proxy
  app.get("/api/bus/gmb/eta/:routeId/:stopId", async (req, res) => {
    try {
      const response = await fetch(`https://data.etagmb.gov.hk/eta/route-stop/${req.params.routeId}/${req.params.stopId}`);
      const data = await response.json();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch GMB data" });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    process.env.DISABLE_HMR = "true";
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa",
    });
    app.get("/@vite/client", async (_req, res, next) => {
      try {
        const result = await vite.transformRequest("/@vite/client");
        if (!result) return next();
        const code = result.code
          .replaceAll("await wsTransport.connect(handlers);", "return;")
          .replace('throw new Error("send was called before connect");', "return;")
          .replace("wsTransport.send(data);", "/* HMR WebSocket send disabled */")
          .replace("await wsTransport.disconnect();", "/* HMR WebSocket disconnect disabled */");
        res.setHeader("Content-Type", "application/javascript");
        res.send(code);
      } catch {
        next();
      }
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

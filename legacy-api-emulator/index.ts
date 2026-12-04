import "dotenv/config";
import express, { NextFunction, Request, Response } from "express";
import { getHistoryPage, InvalidCursorError } from "./services/history";
import { closeAllLiveConnections, handleLiveConnection } from "./services/live";

const PAT = process.env.LEGACY_API_PAT?.trim() ?? "";
const PORT = process.env.PORT ?? 4000;

const app = express();

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use((req: Request, res: Response, next: NextFunction) => {
  if (!PAT) return next();

  if (req.headers.authorization !== `Bearer ${PAT}`) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
});

app.get("/history", (req: Request, res: Response) => {
  const cursor =
    typeof req.query.cursor === "string" ? req.query.cursor : undefined;

  try {
    const page = getHistoryPage(cursor);
    console.info(
      `[History] Served ${page.data.length} games (cursor: ${cursor ?? "<none>"}).`,
    );
    res.json(page);
  } catch (error) {
    if (error instanceof InvalidCursorError) {
      res.status(400).json({ error: error.message });
      return;
    }
    throw error;
  }
});

app.get("/live", handleLiveConnection);

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(`[Error] ${err.stack}`);
  res.status(500).json({ error: "Something went wrong!" });
});

const server = app.listen(PORT, () => {
  console.log(
    `[Emulator] Legacy API emulator listening on port ${PORT} (auth ${PAT ? "on" : "off"}).`,
  );
});

function shutdown(signal: string) {
  console.log(`${signal} received, shutting down.`);
  closeAllLiveConnections();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

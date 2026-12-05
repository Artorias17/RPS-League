import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { seedGameResultsFromHistory } from "./services/seed-game-data-service";
import playerRouter from "./routers/player-router";
import gameRouter from "./routers/game-router";
import { getMetaData } from "./services/metadata-service";
import { requireApiPat } from "./utils/api-pat-middleware";
import { startRetentionCleanup } from "./services/retention-service";

export const intervalIds: NodeJS.Timeout[] = [];
export const serverStartedAt = new Date();
export const fetchHistoryEveryMs = 10000;
export const fetchLatestHistoryEveryMs = 3600000;

const app = express();
const port = process.env.PORT || 3000;

const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

if (!allowedOrigins.length) {
  console.warn(
    "[Server] CORS_ALLOWED_ORIGINS is not set; allowing requests from any origin",
  );
}

// Middleware
app.use(cors({ origin: allowedOrigins.length > 0 ? allowedOrigins : "*" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api", requireApiPat);

// Routes
app.get("/", (req: Request, res: Response) => {
  res.json({ message: "Welcome to the RPS backend API." });
});

app.get("/api/metadata", async (req: Request, res: Response) => {
  const metadata = await getMetaData();
  res.json(metadata);
});

app.use("/api/games", gameRouter);
app.use("/api/players", playerRouter);

app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok" });
});

// Error handling middleware
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(`[Error] ${err.stack}`);
  res.status(500).json({ error: "Something went wrong!" });
});

// Start server
const server = app.listen(port, async () => {
  serverStartedAt.setTime(Date.now());
  console.log(
    `[Server] Server started at ${serverStartedAt.toISOString()} and is running on port ${port}`,
  );
  const seedIntervalId = await seedGameResultsFromHistory(fetchHistoryEveryMs);
  const seedLatestIntervalId = await seedGameResultsFromHistory(
    fetchLatestHistoryEveryMs,
    true,
  );

  intervalIds.push(
    seedIntervalId,
    seedLatestIntervalId,
    startRetentionCleanup(),
  );
});

// Cleanup function to clear all intervals and close server
function cleanup() {
  console.log("Cleaning up intervals...");
  intervalIds.forEach((id) => clearInterval(id));
  intervalIds.length = 0;

  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });

  // Force exit if server doesn't close within 5 seconds
  setTimeout(() => {
    console.error("Forced shutdown after timeout");
    process.exit(1);
  }, 5000).unref();
}

// Handle graceful shutdown
server.on("close", () => {
  console.log("Server close event triggered");
  intervalIds.forEach((id) => clearInterval(id));
});

// Handle process termination signals
process.on("SIGTERM", () => {
  console.log("SIGTERM received");
  cleanup();
});

process.on("SIGINT", () => {
  console.log("SIGINT received (Ctrl+C)");
  cleanup();
});

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  cleanup();
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
  cleanup();
});

import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import {
  getGameResultsFromHistory,
  subscribeLiveGameResults,
} from "./services/legacy-api-service";
import {
  addGameResults,
  getEarliestDataCoverage,
  upsertDataCoverage,
} from "./services/game-service";

export const intervalIds: NodeJS.Timeout[] = [];

const app = express();
const PORT = process.env.BACKEND_PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get("/", (req: Request, res: Response) => {
  res.json({ message: "Welcome to the RPS backend API." });
});

app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok" });
});

// Error handling middleware
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

// Start server
const server = app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);

  const dataCoverage = await getEarliestDataCoverage();
  const earliestTimeInMsCovered =
    dataCoverage?.since.getMilliseconds() || Date.now();
  let cursor = dataCoverage?.cursor || "";

  const seedIntervalId = setInterval(async () => {
    let response = await getGameResultsFromHistory(cursor);
    let commitCount = await addGameResults(response.data);

    let earliestTimeInMs = Math.min(...response.data.map((x) => x.time));

    if (earliestTimeInMsCovered > earliestTimeInMs) {
      upsertDataCoverage(response.cursor, earliestTimeInMs);
    }

    cursor = response.cursor;

    if (commitCount < response.data.length) {
      clearInterval(seedIntervalId);
      const intervalIndex = intervalIds.indexOf(seedIntervalId);
      if (intervalIndex !== -1) {
        intervalIds.splice(intervalIndex, 1);
      }
    }
    console.info(
      `[INFO] Game Results Fetched. Received ${response.data.length}. Commited ${commitCount}.`,
    );
  }, 60000);

  intervalIds.push(seedIntervalId);

  subscribeLiveGameResults();

  const newHistoryFetchIntervalId = setInterval(async () => {
    let response = await getGameResultsFromHistory(cursor);
    let commitCount = await addGameResults(response.data);

    console.info(
      `[INFO] Game Results Fetched. Received ${response.data.length}. Commited ${commitCount}.`,
    );
  }, 60000);

  intervalIds.push(newHistoryFetchIntervalId);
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

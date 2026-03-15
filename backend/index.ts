import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { subscribeLiveGameResults } from "./services/legacy-api-service";
import { seedGameResultsFromHistory } from "./services/seed-game-data-service";
import playerRouter from "./routers/player-router";
import gameRouter from "./routers/game-router";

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
app.get("/metadata", (req: Request, res: Response) => {
  res.json({ message: "Welcome to the RPS backend API." });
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
const server = app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);
  const seedIntervalId = await seedGameResultsFromHistory(10000);
  const seedLatestIntervalId = await seedGameResultsFromHistory(3600000, true);

  intervalIds.push(seedIntervalId, seedLatestIntervalId);

  subscribeLiveGameResults();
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

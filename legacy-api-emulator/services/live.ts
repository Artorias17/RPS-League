import { Request, Response } from "express";
import { floorToHour, getTimeMs, HOUR_MS } from "../constants";
import { generateGamesForHour } from "./game-generator";
import { GameResult } from "../types/game-result";

const clients = new Set<Response>();
let timer: NodeJS.Timeout | null = null;

// Upcoming games of the current hour, newest first, so pop() gives the next one
let gamesInHour: GameResult[] = [];

function getNextGameAfter(timeMs: number): GameResult {
  let hourStart = floorToHour(timeMs);
  // Keep only games after timeMs; if this hour has none left, try the next hour
  while (!gamesInHour.length) {
    gamesInHour = generateGamesForHour(hourStart)
      .filter((game) => getTimeMs(game.time) > timeMs)
      .reverse();
    hourStart += HOUR_MS;
  }
  return gamesInHour.pop()!;
}

function scheduleNextGame(afterMs = Date.now()) {
  const game = getNextGameAfter(afterMs);
  const gameTime = getTimeMs(game.time);
  timer = setTimeout(
    () => {
      broadcast(game);
      scheduleNextGame(gameTime);
    },
    Math.max(0, gameTime - Date.now()),
  );
}

function broadcast(game: GameResult) {
  const payload = `data: ${JSON.stringify(game)}\n\n`;
  for (const client of clients) {
    client.write(payload);
  }
  console.info(`[Live] Sent game ${game.gameId} to ${clients.size} client(s).`);
}

function removeClient(response: Response) {
  clients.delete(response);
  if (!clients.size && timer) {
    clearTimeout(timer);
    timer = null;
    gamesInHour = [];
  }
  console.info(`[Live] Client disconnected. ${clients.size} remaining.`);
}

export function handleLiveConnection(req: Request, res: Response) {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    // Stop reverse proxies from buffering the stream.
    "X-Accel-Buffering": "no",
  });
  res.flushHeaders();

  clients.add(res);
  if (!timer) scheduleNextGame();
  console.info(`[Live] Client connected. ${clients.size} connected.`);

  req.on("close", () => removeClient(res));
}

export function closeAllLiveConnections() {
  for (const client of clients) {
    client.end();
  }
  clients.clear();
  if (timer) clearTimeout(timer);
  timer = null;
  gamesInHour = [];
}

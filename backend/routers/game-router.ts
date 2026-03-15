import { Router, Request, Response } from "express";
import { GameResult } from "../generated/prisma/client.js";
import { GameResultDTO } from "../types/game-result.js";
import {
  getGameResultState,
  getGameResultsWithFilter,
} from "../services/game-service.js";
import { addSseClient } from "../services/sse-relay-service.js";
import { GameResultsFilter } from "../types/filter.js";
import { decodeCursor } from "../utils/cursor.js";
import { PaginatedData } from "../types/paginated-data.js";

const router = Router();

const MAX_PAGE_SIZE = 30;

function toGameResultDTO(g: GameResult) {
  return {
    gameId: g.gameId,
    time: g.time.getTime(),
    playerAName: g.playerAName,
    playerAMove: g.playerAMove,
    playerBName: g.playerBName,
    playerBMove: g.playerBMove,
    result: getGameResultState(g.playerAMove, g.playerBMove),
  };
}

// GET /api/games/live  — SSE stream relay to frontend
router.get("/live", (req: Request, res: Response) => {
  console.info("[SSE Relay Endpoint] Got a connection request.");

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  addSseClient(res);
});

// GET /api/games?timeStart=<number>&timeEnd=<number>&pageSize=<number>&cursor=<id>&playerName=<string>
router.get("/", async (req: Request, res: Response) => {
  console.info("[Get GameResults Endpoint] Got a connection request.");
  const { timeStart, timeEnd, pageSize, cursor, playerName } =
    req.query as Record<string, string>;

  const params = {
    start: Number.parseInt(timeStart),
    end: Number.parseInt(timeEnd),
    pageSize: Number.parseInt(pageSize),
    cursor,
    playerName,
  };

  if (
    isNaN(params.start) ||
    isNaN(params.end) ||
    isNaN(params.pageSize) ||
    params.pageSize > MAX_PAGE_SIZE ||
    (params.cursor && typeof params.cursor !== "string") ||
    (params.playerName && typeof params.playerName !== "string") ||
    params.start < 0 ||
    params.end < 0
  ) {
    res.status(400).send("Bad Request!");
    return;
  }

  const filter: GameResultsFilter = {
    pageSize: params.pageSize,
    cursor: cursor ? decodeCursor(cursor) : undefined,
    startDate: params.start > 0 ? new Date(params.start) : undefined,
    endDate: params.end > 0 ? new Date(params.end) : undefined,
    player: params.playerName ?? undefined,
  };

  const paginatedGameResults = await getGameResultsWithFilter(filter);

  const dto: PaginatedData<GameResultDTO> = {
    data: paginatedGameResults.data.map((x) => toGameResultDTO(x)),
    cursor: paginatedGameResults.cursor,
  };

  res.json(dto);
});

export default router;

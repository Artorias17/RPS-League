import { Router, Request, Response } from "express";
import { GameResult } from "../generated/prisma/client";
import { GameResultDTO } from "../types/game-result";
import {
  getGameResultState,
  getGameResultsWithFilter,
} from "../services/game-service";
import { addSseClient } from "../services/sse-relay-service";
import { GameResultsFilter } from "../types/filter";
import { decodeCursor } from "../utils/cursor";
import { PaginatedData } from "../types/paginated-data";
import { MAX_PAGE_SIZE } from "../constants";

const router = Router();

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
    req.query as Record<string, string | undefined>;

  const params = {
    start: timeStart ? Number.parseInt(timeStart) : undefined,
    end: timeEnd ? Number.parseInt(timeEnd) : undefined,
    pageSize: pageSize ? Number.parseInt(pageSize) : MAX_PAGE_SIZE,
    cursor: cursor === "null" ? null : (cursor ?? ""),
    playerName,
  };

  if (
    (params.start && (isNaN(params.start) || params.start < 0)) ||
    (params.end && (isNaN(params.end) || params.end < 0)) ||
    (params.pageSize &&
      (isNaN(params.pageSize) || params.pageSize > MAX_PAGE_SIZE)) ||
    params.cursor === null
  ) {
    res.status(400).send("Bad Request!");
    return;
  }

  const filter: GameResultsFilter = {
    startDate: params.start !== undefined ? new Date(params.start) : undefined,
    endDate: params.end !== undefined ? new Date(params.end) : undefined,
    cursor: params.cursor ? decodeCursor(params.cursor) : undefined,
    player: params.playerName ?? undefined,
  };

  const paginatedGameResults = await getGameResultsWithFilter(
    filter,
    params.pageSize,
  );

  const dto: PaginatedData<GameResultDTO> = {
    data: paginatedGameResults.data.map((x) => toGameResultDTO(x)),
    cursor: paginatedGameResults.cursor,
  };

  res.json(dto);
});

export default router;

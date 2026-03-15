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
import { validateQueryParams } from "../utils/route-validation";
import { ValidationRules } from "../types/validation-rules";

const gameRouter = Router();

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
gameRouter.get("/live", (req: Request, res: Response) => {
  console.info("[SSE Relay Endpoint] Got a connection request.");

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  addSseClient(res);
});

// GET /api/games?timeStart=<number>&timeEnd=<number>&pageSize=<number>&cursor=<id>&playerName=<string>
gameRouter.get("/", async (req: Request, res: Response) => {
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

  const rules: ValidationRules<
    Omit<GameResultsFilter, "StartDate" | "EndDate"> & {
      pageSize: number;
      start: number | undefined;
      end: number | undefined;
    }
  > = {
    start: (v) => v === undefined || (!isNaN(v) && v >= 0),
    end: (v) => v === undefined || (!isNaN(v) && v >= 0),
    pageSize: (v) => !isNaN(v) && v > 0 && v <= MAX_PAGE_SIZE,
    cursor: (v) => v !== null,
  };

  const validated = validateQueryParams(params, rules, (msg) =>
    res.status(400).send(msg),
  );
  if (Object.keys(validated).length === 0) return;

  const filter: GameResultsFilter = {
    startDate:
      validated.start !== undefined ? new Date(validated.start) : undefined,
    endDate: validated.end !== undefined ? new Date(validated.end) : undefined,
    cursor: validated.cursor ? decodeCursor(validated.cursor) : undefined,
    player: validated.playerName ?? undefined,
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

export default gameRouter;

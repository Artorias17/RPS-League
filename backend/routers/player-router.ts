import { Router, Request, Response } from "express";
import { PlayerDTO, PlayerTotals } from "../types/player";
import {
  getPlayerNames,
  getPlayersForLeaderboardWithFilter,
  getPlayerStatsByName,
  getPlayerTotals,
} from "../services/player-service";
import { MAX_PAGE_SIZE } from "../constants";
import { LeaderboardSort, PlayerLeaderboardFilter } from "../types/filter";
import { decodeCursor, isValidCursor } from "../utils/cursor";
import { validateQueryParams } from "../utils/route-validation";
import { ValidationRules } from "../types/validation-rules";

const playerRouter = Router();

const isOptionalTime = (v?: number) => v === undefined || (!isNaN(v) && v >= 0);

playerRouter.get("/", async (req: Request, res: Response) => {
  console.info("[GET Player Names Endpoint] Got a connection.");
  const names = await getPlayerNames();
  return res.json(names);
});

// GET /api/players/:name/stats?timeStart=<number>&timeEnd=<number>
playerRouter.get("/:name/stats", async (req: Request, res: Response) => {
  console.info("[GET Player Stats Endpoint] Got a connection.");

  const { name } = req.params;

  if (typeof name !== "string") {
    res.status(404).send("Resource doesn't exist.");
    return;
  }

  const { timeStart, timeEnd } = req.query as Record<
    string,
    string | undefined
  >;
  const params = {
    start: timeStart ? Number.parseInt(timeStart) : undefined,
    end: timeEnd ? Number.parseInt(timeEnd) : undefined,
  };

  const rules: ValidationRules<typeof params> = {
    start: isOptionalTime,
    end: isOptionalTime,
  };
  const validated = validateQueryParams(params, rules, (msg) =>
    res.status(400).send(msg),
  );
  if (Object.keys(validated).length === 0) return;

  const player = await getPlayerStatsByName(name);

  if (!player) {
    res.status(404).send("Resource doesn't exist.");
    return;
  }

  const totals = await getPlayerTotals(name, {
    startDate:
      validated.start !== undefined ? new Date(validated.start) : undefined,
    endDate: validated.end !== undefined ? new Date(validated.end) : undefined,
  });

  // rank is the all-time one; everything else covers the requested period
  const dto: PlayerDTO & PlayerTotals = {
    name: player.name,
    matches: totals.wins + totals.losses + totals.draws,
    rank: player.rank,
    ...totals,
  };

  res.json(dto);
});

// GET /api/players/leaderboard?timeStart=<number>&timeEnd=<number>&pageSize=<number>&cursor=<id>
playerRouter.get("/leaderboard", async (req: Request, res: Response) => {
  console.info("[GET Player Leaderboard Endpoint] Got a connection.");

  const { timeStart, timeEnd, pageSize, cursor, sort } = req.query as Record<
    string,
    string | undefined
  >;

  const params = {
    start: timeStart ? Number.parseInt(timeStart) : undefined,
    end: timeEnd ? Number.parseInt(timeEnd) : undefined,
    pageSize: pageSize ? Number.parseInt(pageSize) : MAX_PAGE_SIZE,
    cursor: cursor === "null" ? null : (cursor ?? ""),
    sort: (sort ?? "wins") as LeaderboardSort,
  };

  const rules: ValidationRules<typeof params> = {
    start: isOptionalTime,
    end: isOptionalTime,
    pageSize: (v) => !isNaN(v) && v > 0 && v <= MAX_PAGE_SIZE,
    // "" means first page
    cursor: (v) => v !== null && (v === "" || isValidCursor(v)),
    sort: (v) => v === "wins" || v === "rate",
  };

  const validated = validateQueryParams(params, rules, (msg) =>
    res.status(400).send(msg),
  );
  if (Object.keys(validated).length === 0) return;

  const filter: PlayerLeaderboardFilter = {
    startDate:
      validated.start !== undefined ? new Date(validated.start) : undefined,
    endDate: validated.end !== undefined ? new Date(validated.end) : undefined,
    cursor: validated.cursor ? decodeCursor(validated.cursor) : undefined,
    sort: validated.sort,
  };

  const leaderboardPlayers = await getPlayersForLeaderboardWithFilter(
    filter,
    params.pageSize,
  );

  res.json(leaderboardPlayers);
});

export default playerRouter;

import { Router, Request, Response } from "express";
import { PlayerDTO } from "../types/player";
import {
  getPlayerNames,
  getPlayersForLeaderboardWithFilter,
  getPlayerStatsByName,
} from "../services/player-service";
import { MAX_PAGE_SIZE } from "../constants";
import { PlayerLeaderboardFilter } from "../types/filter";
import { decodeCursor } from "../utils/cursor";
import { validateQueryParams } from "../utils/route-validation";
import { ValidationRules } from "../types/validation-rules";

const playerRouter = Router();

playerRouter.get("/", async (req: Request, res: Response) => {
  console.info("[GET Player Names Endpoint] Got a connection.");
  const names = await getPlayerNames();
  return res.json(names);
});

// GET /api/players/:name/stats
playerRouter.get("/:name/stats", async (req: Request, res: Response) => {
  console.info("[GET Player Stats Endpoint] Got a connection.");

  const { name } = req.params;

  if (typeof name !== "string") {
    res.status(404).send("Resource doesn't exist.");
    return;
  }

  const player = await getPlayerStatsByName(name);

  if (!player) {
    res.status(404).send("Resource doesn't exist.");
    return;
  }

  const dto: PlayerDTO = {
    name: player.name,
    matches: player.wins + player.losses + player.draws,
    wins: player.wins,
    losses: player.losses,
    draws: player.draws,
    rank: player.rank,
  };

  res.json(dto);
});

// GET /api/players/leaderboard?timeStart=<number>&timeEnd=<number>&pageSize=<number>&cursor=<id>
playerRouter.get("/leaderboard", async (req: Request, res: Response) => {
  console.info("[GET Player Leaderboard Endpoint] Got a connection.");

  const { timeStart, timeEnd, pageSize, cursor } = req.query as Record<
    string,
    string | undefined
  >;

  const params = {
    start: timeStart ? Number.parseInt(timeStart) : undefined,
    end: timeEnd ? Number.parseInt(timeEnd) : undefined,
    pageSize: pageSize ? Number.parseInt(pageSize) : MAX_PAGE_SIZE,
    cursor: cursor === "null" ? null : (cursor ?? ""),
  };

  const rules: ValidationRules<
    Omit<PlayerLeaderboardFilter, "StartDate" | "EndDate"> & {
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

  const filter: PlayerLeaderboardFilter = {
    startDate:
      validated.start !== undefined ? new Date(validated.start) : undefined,
    endDate: validated.end !== undefined ? new Date(validated.end) : undefined,
    cursor: validated.cursor ? decodeCursor(validated.cursor) : undefined,
  };

  const leaderboardPlayers = await getPlayersForLeaderboardWithFilter(
    filter,
    params.pageSize,
  );

  res.json(leaderboardPlayers);
});

export default playerRouter;

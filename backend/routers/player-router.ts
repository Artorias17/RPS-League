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

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  console.info("[GET Player Names Endpoint] Got a connection.");
  const names = await getPlayerNames();
  return res.json(names);
});

// GET /api/players/:name/stats
router.get("/:name/stats", async (req: Request, res: Response) => {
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
router.get("/leaderboard", async (req: Request, res: Response) => {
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

  const filter: PlayerLeaderboardFilter = {
    startDate: params.start !== undefined ? new Date(params.start) : undefined,
    endDate: params.end !== undefined ? new Date(params.end) : undefined,
    cursor: params.cursor ? decodeCursor(params.cursor) : undefined,
  };

  const leaderboardPlayers = await getPlayersForLeaderboardWithFilter(
    filter,
    params.pageSize,
  );

  res.json(leaderboardPlayers);
});

export default router;

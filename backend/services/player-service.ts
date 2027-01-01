import {
  GameResult,
  Player,
  Result,
  PrismaClient,
  Prisma,
  Move,
} from "../generated/prisma/client";
import { prisma } from "../lib/prisma";
import { PlayerLeaderboardFilter } from "../types/filter";
import { PaginatedData } from "../types/paginated-data";
import { PlayerDTO, PlayerTotals } from "../types/player";
import { PrismaClientTx } from "../types/prisma-client";
import { encodeAsCursor } from "../utils/cursor";
import { MIN_MATCHES_FOR_RATE } from "../constants";
import { toUtcDay } from "../utils";

export async function upsertPlayersFromGameResults(
  results: GameResult[],
  prismaClient: PrismaClientTx | PrismaClient = prisma,
) {
  const playerNameSet = new Set<string>(
    results.map((x) => [x.playerAName, x.playerBName]).flat(),
  );

  let players = Object.fromEntries(
    Array.from(playerNameSet.values(), (name) => [
      name,
      {
        name,
        wins: 0,
        draws: 0,
        losses: 0,
      } as Player,
    ]),
  ) as Record<string, Player>;

  results.forEach((x) => {
    if (x.result == Result.Draw) {
      players[x.playerAName].draws++;
      players[x.playerBName].draws++;
    } else if (x.result == Result.PlayerA) {
      players[x.playerAName].wins++;
      players[x.playerBName].losses++;
    } else if (x.result == Result.PlayerB) {
      players[x.playerAName].losses++;
      players[x.playerBName].wins++;
    }
  });

  // Single bulk upsert query using parameterized SQL
  const playerValues = Object.values(players);

  if (playerValues.length == 0) return 0;

  try {
    // Build parameterized VALUES clauses
    const values = playerValues.map(
      (x) =>
        Prisma.sql`(${x.name}, ${x.wins}, ${x.draws}, ${x.losses}, NOW(), NOW())`,
    );

    // EXCLUDED is a PostgreSQL-specific keyword that refers
    // to the row that was attempted to be inserted.
    const upsertedPlayerCount = await prismaClient.$executeRaw`
      INSERT INTO "Player" (name, wins, draws, losses, "createdAt", "updatedAt")
      VALUES ${Prisma.join(values)}
      ON CONFLICT (name) 
      DO UPDATE SET
        wins = "Player".wins + EXCLUDED.wins,
        draws = "Player".draws + EXCLUDED.draws,
        losses = "Player".losses + EXCLUDED.losses,
        "updatedAt" = NOW()
    `;

    return upsertedPlayerCount;
  } catch (error) {
    console.error("[Error] Failed to upsert players:", error);
    throw error;
  }
}

export async function addPlayersFromGameResults(
  results: GameResult[],
  prismaClient: PrismaClientTx | PrismaClient = prisma,
) {
  const playerNameSet = new Set<string>(
    results.map((x) => [x.playerAName, x.playerBName]).flat(),
  );

  let players = Array.from(
    playerNameSet.values(),
    (name) =>
      ({
        name,
        wins: 0,
        draws: 0,
        losses: 0,
      }) as Player,
  );

  if (players.length == 0) return 0;

  try {
    const playersAddedPayload = await prismaClient.player.createMany({
      data: players,
      skipDuplicates: true,
    });

    return playersAddedPayload.count;
  } catch (error) {
    console.error("[Error] Failed to insert players:", error);
    throw error;
  }
}

export async function getPlayerNames() {
  try {
    const names = await prisma.player.findMany({
      select: {
        name: true,
      },
      orderBy: {
        name: "asc",
      },
    });
    return names.map((x) => x.name);
  } catch (error) {
    console.error("[Error] Failed to get player names:", error);
    throw error;
  }
}

export async function getPlayerStatsByName(name: string) {
  try {
    const results: (Player & { rank: number })[] = await prisma.$queryRaw`
    SELECT * FROM (
    SELECT *, ROW_NUMBER() OVER (
      ORDER BY wins DESC, draws DESC, losses ASC, name ASC
    ) AS rank
    FROM "Player" ) ranked
    WHERE name = ${name}`;

    results.forEach((x) => (x.rank = Number(x.rank)));
    if (results && results[0]) {
      return results[0];
    }
  } catch (error) {
    console.error("[Error] Failed to get player stats:", error);
    throw error;
  }
}

/** One player's record and throw counts for a period, archived days included. */
export async function getPlayerTotals(
  name: string,
  { startDate, endDate }: PlayerLeaderboardFilter,
) {
  const games = [Prisma.sql`TRUE`];
  const days = [Prisma.sql`"playerName" = ${name}`];
  if (startDate) {
    games.push(Prisma.sql`"time" >= ${startDate}`);
    days.push(Prisma.sql`"day" >= ${toUtcDay(startDate)}::date`);
  }
  if (endDate) {
    games.push(Prisma.sql`"time" <= ${endDate}`);
    days.push(Prisma.sql`"day" <= ${toUtcDay(endDate)}::date`);
  }
  const gamesSql = Prisma.join(games, " AND ");

  try {
    const [totals] = await prisma.$queryRaw<PlayerTotals[]>`
      SELECT
        COALESCE(SUM(w), 0) AS "wins",
        COALESCE(SUM(l), 0) AS "losses",
        COALESCE(SUM(d), 0) AS "draws",
        COALESCE(SUM(rock), 0) AS "rock",
        COALESCE(SUM(paper), 0) AS "paper",
        COALESCE(SUM(scissors), 0) AS "scissors"
      FROM (
        SELECT
          ("result" = ${Result.PlayerA})::int AS w,
          ("result" = ${Result.PlayerB})::int AS l,
          ("result" = ${Result.Draw})::int AS d,
          ("playerAMove" = ${Move.ROCK})::int AS rock,
          ("playerAMove" = ${Move.PAPER})::int AS paper,
          ("playerAMove" = ${Move.SCISSORS})::int AS scissors
        FROM "GameResult" WHERE "playerAName" = ${name} AND ${gamesSql}
        UNION ALL
        SELECT
          ("result" = ${Result.PlayerB})::int,
          ("result" = ${Result.PlayerA})::int,
          ("result" = ${Result.Draw})::int,
          ("playerBMove" = ${Move.ROCK})::int,
          ("playerBMove" = ${Move.PAPER})::int,
          ("playerBMove" = ${Move.SCISSORS})::int
        FROM "GameResult" WHERE "playerBName" = ${name} AND ${gamesSql}
        UNION ALL
        SELECT wins, losses, draws, rock, paper, scissors
        FROM "PlayerDailyStats" WHERE ${Prisma.join(days, " AND ")}
      ) stats
    `;

    return Object.fromEntries(
      Object.entries(totals).map(([key, value]) => [key, Number(value)]),
    ) as PlayerTotals;
  } catch (error) {
    console.error("[Error] Failed to get player totals:", error);
    throw error;
  }
}

export async function getPlayersForLeaderboardWithFilter(
  filter: PlayerLeaderboardFilter,
  take?: number,
) {
  try {
    const createdBefore = filter.cursor
      ? new Date(filter.cursor.createdBefore)
      : new Date();

    const whereClauses: Prisma.Sql[] = [];

    whereClauses.push(Prisma.sql`"createdAt" < ${createdBefore}`);

    if (filter.startDate) {
      whereClauses.push(Prisma.sql`"time" >= ${filter.startDate}`);
    }
    if (filter.endDate) {
      whereClauses.push(Prisma.sql`"time" <= ${filter.endDate}`);
    }

    let fromRank = 1;
    if (filter.cursor) {
      const parsed = Number.parseInt(
        filter.cursor.nextId.split(":").pop() ?? "",
      );
      if (isNaN(parsed)) throw new Error("Wrong cursor data");
      fromRank = parsed;
    }

    const whereClauseSql = whereClauses.length
      ? Prisma.sql`WHERE ${Prisma.join(whereClauses, " AND ")}`
      : Prisma.empty;

    const dailyClauses: Prisma.Sql[] = [];
    if (filter.startDate) {
      dailyClauses.push(
        Prisma.sql`"day" >= ${toUtcDay(filter.startDate)}::date`,
      );
    }
    if (filter.endDate) {
      dailyClauses.push(Prisma.sql`"day" <= ${toUtcDay(filter.endDate)}::date`);
    }
    const dailyWhereSql = dailyClauses.length
      ? Prisma.sql`WHERE ${Prisma.join(dailyClauses, " AND ")}`
      : Prisma.empty;

    // Ranks follow the sort, so the rank cursor pages either order
    const orderSql =
      filter.sort === "rate"
        ? Prisma.sql`(SUM(w) + SUM(l) + SUM(d) >= ${MIN_MATCHES_FOR_RATE}) DESC, SUM(w)::float / (SUM(w) + SUM(l) + SUM(d)) DESC, SUM(w) DESC, "playerName" ASC`
        : Prisma.sql`SUM(w) DESC, SUM(d) DESC, SUM(l) ASC, "playerName" ASC`;

    const leaderboardPlayers = await prisma.$queryRaw<PlayerDTO[]>`
      SELECT * FROM (
        SELECT
          "playerName" AS "name",
          SUM(w) AS "wins",
          SUM(l) AS "losses",
          SUM(d) AS "draws",
          SUM(w) + SUM(l) + SUM(d) AS "matches",
          ROW_NUMBER() OVER (
            ORDER BY ${orderSql}
          ) AS "rank"
        FROM (
          SELECT "playerAName" AS "playerName",
            CASE WHEN "result" = ${Result.PlayerA} THEN 1 ELSE 0 END AS w,
            CASE WHEN "result" = ${Result.PlayerB} THEN 1 ELSE 0 END AS l,
            CASE WHEN "result" = ${Result.Draw}    THEN 1 ELSE 0 END AS d
          FROM "GameResult" ${whereClauseSql}
          UNION ALL
          SELECT "playerBName" AS "playerName",
            CASE WHEN "result" = ${Result.PlayerB} THEN 1 ELSE 0 END AS w,
            CASE WHEN "result" = ${Result.PlayerA} THEN 1 ELSE 0 END AS l,
            CASE WHEN "result" = ${Result.Draw}    THEN 1 ELSE 0 END AS d
          FROM "GameResult" ${whereClauseSql}
          UNION ALL
          SELECT "playerName", wins AS w, losses AS l, draws AS d
          FROM "PlayerDailyStats" ${dailyWhereSql}
        ) stats
        GROUP BY "playerName"
      ) "finalStats"
      WHERE "finalStats"."rank" >= ${fromRank}
      ${take != null && take > 0 ? Prisma.sql`LIMIT ${take + 1}` : Prisma.empty}
    `;

    leaderboardPlayers.forEach((x) => {
      x.wins = Number(x.wins);
      x.losses = Number(x.losses);
      x.draws = Number(x.draws);
      x.rank = Number(x.rank);
      x.matches = Number(x.matches);
    });

    const nextCursorPlayer =
      take && take + 1 === leaderboardPlayers.length
        ? leaderboardPlayers.pop()
        : null;

    const nextCursorId = nextCursorPlayer
      ? `${nextCursorPlayer.name}:${nextCursorPlayer.rank}`
      : null;

    const nextCursor = nextCursorId
      ? encodeAsCursor(nextCursorId, createdBefore.getTime())
      : null;

    return {
      data: leaderboardPlayers,
      cursor: nextCursor,
    } satisfies PaginatedData<PlayerDTO>;
  } catch (error) {
    console.error("[Error] Failed to get player for leaderboard:", error);
    throw error;
  }
}

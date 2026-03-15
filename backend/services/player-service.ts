import {
  GameResult,
  Player,
  Result,
  PrismaClient,
  Prisma,
} from "../generated/prisma/client";
import { prisma } from "../lib/prisma";
import { PlayerLeaderboardFilter } from "../types/filter";
import { PaginatedData } from "../types/paginated-data";
import { PlayerDTO } from "../types/player";
import { PrismaClientTx } from "../types/prisma-client";
import { encodeAsCursor } from "../utils/cursor";
import { getGameResultsWithFilter } from "./game-service";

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
    SELECT *, ROW_NUMBER() OVER (ORDER BY wins DESC) AS rank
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

export async function getPlayersForLeaderboardWithFilter(
  filter: PlayerLeaderboardFilter,
  take?: number,
) {
  try {
    const gameResults = await getGameResultsWithFilter({
      ...filter,
      cursor: undefined,
    });
    const playerNames = new Set<string>(
      gameResults.data.map((x) => [x.playerAName, x.playerBName]).flat(),
    );

    const leaderboardPlayers: Record<
      string,
      { wins: number; draws: number; losses: number }
    > = Object.fromEntries(
      Array.from(playerNames.values()).map((name) => [
        name,
        { wins: 0, draws: 0, losses: 0 },
      ]),
    );

    gameResults.data.forEach((x) => {
      if (x.result === Result.PlayerA) {
        leaderboardPlayers[x.playerAName].wins++;
        leaderboardPlayers[x.playerBName].losses++;
      }
      if (x.result === Result.PlayerB) {
        leaderboardPlayers[x.playerAName].losses++;
        leaderboardPlayers[x.playerBName].wins++;
      }
      if (x.result === Result.Draw) {
        leaderboardPlayers[x.playerAName].draws++;
        leaderboardPlayers[x.playerBName].draws++;
      }
    });

    let historicalLeaderboard = Object.entries(leaderboardPlayers).map(
      ([name, stats]) => ({
        name,
        ...stats,
      }),
    );

    historicalLeaderboard.sort((a, b) => {
      let x = b.wins - a.wins; // More wins first
      if (x === 0) x = b.draws - a.draws; // More draws next
      if (x === 0) x = a.losses - b.losses; // Fewer losses next
      return x;
    });

    const startIndex = filter.cursor
      ? Math.max(
          historicalLeaderboard.findIndex(
            (player) => player.name === filter.cursor?.nextId,
          ),
          0,
        )
      : 0;

    const slicedLeaderboard = take
      ? historicalLeaderboard.slice(startIndex, startIndex + take + 1)
      : historicalLeaderboard.slice(startIndex);

    const nextCursorId =
      take && startIndex + take + 1 < historicalLeaderboard.length
        ? slicedLeaderboard.pop()!.name
        : null;

    const createdBefore = filter.cursor
      ? new Date(filter.cursor.createdBefore).getTime()
      : new Date().getTime();

    const nextCursor = nextCursorId
      ? encodeAsCursor(nextCursorId, createdBefore)
      : null;

    const paginatedData: PaginatedData<PlayerDTO> = {
      data: slicedLeaderboard.map((x, index) => ({
        wins: x.wins,
        draws: x.draws,
        losses: x.losses,
        matches: x.wins + x.losses + x.draws,
        name: x.name,
        rank: index + startIndex + 1,
      })),
      cursor: nextCursor,
    };

    return paginatedData;
  } catch (error) {
    console.error("[Error] Failed to get player for leaderboard:", error);
    throw error;
  }
}

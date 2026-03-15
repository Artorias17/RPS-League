import { prisma } from "../lib/prisma";
import { GameResultResponse } from "../types/game-result";
import {
  Move,
  GameResult,
  Result,
  PrismaClient,
} from "../generated/prisma/client";
import {
  addPlayersFromGameResults,
  upsertPlayersFromGameResults,
} from "./player-service";
import { PrismaClientTx } from "../types/prisma-client";
import { GameResultsFilter } from "../types/filter";
import { encodeAsCursor } from "../utils/cursor";
import { PaginatedData } from "../types/paginated-data";

export function getGameResultState(
  playerAMove: Move,
  playerBMove: Move,
): Result {
  if (playerAMove === playerBMove) return Result.Draw;

  const winsAgainst: Record<Move, Move> = {
    [Move.ROCK]: Move.SCISSORS,
    [Move.SCISSORS]: Move.PAPER,
    [Move.PAPER]: Move.ROCK,
  };

  if (winsAgainst[playerAMove] === playerBMove) return Result.PlayerA;
  return Result.PlayerB;
}

export async function addGameResults(
  results: GameResultResponse[],
  prismaClient: PrismaClientTx | PrismaClient = prisma,
) {
  if (results.length === 0) {
    console.warn("[addGameResults] No valid game results to add.");
    return 0;
  }

  const data = results.map(
    (x) =>
      ({
        gameId: x.gameId,
        time: new Date(x.time),
        playerAName: x.playerA.name,
        playerAMove: x.playerA.played,
        playerBName: x.playerB.name,
        playerBMove: x.playerB.played,
        result: getGameResultState(x.playerA.played, x.playerB.played),
      }) as GameResult,
  );

  try {
    await addPlayersFromGameResults(data, prismaClient);

    const insertedGameResults =
      await prismaClient.gameResult.createManyAndReturn({
        data,
        skipDuplicates: true,
      });

    if (insertedGameResults.length === 0) return 0;

    await upsertPlayersFromGameResults(insertedGameResults, prismaClient);

    return insertedGameResults.length;
  } catch (error) {
    console.error("[ERROR] Failed to add game results:", error);
    throw error;
  }
}

export async function getGameResult(gameId: string) {
  try {
    const result: GameResult | null = await prisma.gameResult.findFirst({
      where: { gameId: gameId },
    });
    return result;
  } catch (error) {
    console.error("[ERROR] Failed to get the game result:", error);
    throw error;
  }
}

export async function getGameResultsWithFilter(
  filter: GameResultsFilter,
  itemCount?: number,
) {
  try {
    let where: any = {};
    let cursor: any = {};

    if (filter.startDate && filter.startDate.getTime() >= 0) {
      where.time = { ...(where.time ?? {}), gte: filter.startDate };
    }

    if (filter.endDate && filter.endDate.getTime() >= 0) {
      where.time = { ...(where.time ?? {}), lt: filter.endDate };
    }

    if (filter.cursor) {
      where.createdAt = {
        ...(where.createdAt ?? {}),
        lt: filter.cursor.createdBefore,
      };
      cursor = {
        gameId: filter.cursor.nextId,
      };
    }

    if (filter.player) {
      where.OR = [
        { playerAName: filter.player },
        { playerBName: filter.player },
      ];
    }

    const result = await prisma.gameResult.findMany({
      take: itemCount && itemCount + 1,
      where,
      cursor,
      orderBy: {
        time: "desc",
      },
    });

    let nextPageCursor: string | null = null;
    if (itemCount) {
      const createdBefore = filter.cursor?.createdBefore || new Date();
      if (result.length === itemCount + 1) {
        nextPageCursor = encodeAsCursor(
          result.pop()!.gameId,
          createdBefore.getTime(),
        );
      }
    }
    return {
      data: result,
      cursor: nextPageCursor,
    } as PaginatedData<GameResult>;
  } catch (error) {
    console.error("[ERROR] Failed to get the game result:", error);
    throw error;
  }
}

export async function getEarliestDataCoverage() {
  try {
    return await prisma.dataCoverage.findFirst({
      where: { id: 1 },
    });
  } catch (error) {
    console.error(
      "[ERROR] Failed to get the get earliest dataCoverage:",
      error,
    );
    throw error;
  }
}

export async function upsertDataCoverage(
  cursor: string | null,
  time: number,
  prismaClient: PrismaClientTx | PrismaClient = prisma,
) {
  const since = new Date(time);

  try {
    const dataCoverage = await prismaClient.dataCoverage.upsert({
      where: {
        id: 1,
      },
      create: {
        id: 1,
        cursor: cursor,
        since: since,
      },
      update: {
        cursor: cursor,
        since: since,
      },
    });

    return dataCoverage;
  } catch (error) {
    console.error("[ERROR] Failed to upsert dataCoverage:", error);
    throw error;
  }
}

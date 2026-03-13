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
    return -1;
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
    return null;
  }
}

export async function getEarliestDataCoverage() {
  return await prisma.dataCoverage.findFirst({
    where: { id: 1 },
  });
}

export async function upsertDataCoverage(
  cursor: string,
  time: number,
  prismaClient: PrismaClientTx | PrismaClient = prisma,
) {
  const since = new Date(time);

  await prismaClient.dataCoverage.upsert({
    where: {
      id: 1,
    },
    create: {
      id: 1,
      cursor: cursor,
      since: since,
      updatedAt: new Date(),
    },
    update: {
      cursor: cursor,
      since: since,
      updatedAt: new Date(),
    },
  });
}

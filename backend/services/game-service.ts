import { prisma } from "../lib/prisma";
import { GameResultResponse } from "../types/game-result";
import { Move, GameResult, Result } from "../generated/prisma/client";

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

export async function addGameResults(results: GameResultResponse[]) {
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
    const payload = await prisma.gameResult.createMany({
      data: data,
      skipDuplicates: true,
    });
    return payload.count;
  } catch (error) {
    console.error("Failed to add game results:", error);
    return -1;
  }
}

export async function getEarliestDataCoverage() {
  return await prisma.dataCoverage.findFirst({
    where: { id: 1 },
  });
}

export async function upsertDataCoverage(cursor: string, time: number) {
  const since = new Date(time);

  await prisma.dataCoverage.upsert({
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

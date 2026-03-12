import { prisma } from "../lib/prisma";
import { GameResultResponse } from "../types/game-result";
import { Move, GameResult, Result } from "../generated/prisma/client";
import { upsertPlayersFromGameResults } from "./player-service";

export function sanitizeGameResults(results: GameResultResponse[]) {
  const validMoves = Object.values(Move);

  const invalidStringValue = (value: any) =>
    !value || typeof value !== "string" || value.trim() === "";

  const invalidTimestamp = (timestamp: any) =>
    !timestamp ||
    typeof timestamp !== "number" ||
    timestamp <= 0 ||
    isNaN(new Date(timestamp).getTime());

  return results.filter((result) => {
    // Must have a valid gameId
    if (invalidStringValue(result.gameId)) {
      console.warn(`[Sanitize] Invalid gameId: ${result.gameId}`);
      return false;
    }

    // Must have valid player names
    if (invalidStringValue(result.playerA?.name)) {
      console.warn(
        `[Sanitize] Invalid playerA name for game ${result.gameId}: ${result.playerA?.name}`,
      );
      return false;
    }

    if (invalidStringValue(result.playerB?.name)) {
      console.warn(
        `[Sanitize] Invalid playerB name for game ${result.gameId}: ${result.playerB?.name}`,
      );
      return false;
    }

    // Players cannot play against themselves
    if (result.playerA.name === result.playerB.name) {
      console.warn(
        `[Sanitize] Same player on both sides in game ${result.gameId}: ${result.playerA.name}`,
      );
      return false;
    }

    // Must have valid moves
    if (!validMoves.includes(result.playerA.played)) {
      console.warn(
        `[Sanitize] Invalid playerA move in game ${result.gameId}: ${result.playerA.played}`,
      );
      return false;
    }

    if (!validMoves.includes(result.playerB.played)) {
      console.warn(
        `[Sanitize] Invalid playerB move in game ${result.gameId}: ${result.playerB.played}`,
      );
      return false;
    }

    // Must have a valid timestamp
    if (invalidTimestamp(result.time)) {
      console.warn(
        `[Sanitize] Invalid timestamp for game ${result.gameId}: ${result.time}`,
      );
      return false;
    }

    return true;
  });
}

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
  const sanitizedResults = sanitizeGameResults(results);

  if (sanitizedResults.length === 0) {
    console.warn("[addGameResults] No valid game results after sanitization");
    return 0;
  }

  if (sanitizedResults.length < results.length) {
    console.info(
      `[addGameResults] Filtered out ${results.length - sanitizedResults.length} invalid entries`,
    );
  }

  const data = sanitizedResults.map(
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
    const result = await prisma.$transaction(async (tx) => {
      await upsertPlayersFromGameResults(data, tx);

      const gameResultpayload = await tx.gameResult.createMany({
        data: data,
        skipDuplicates: true,
      });

      return gameResultpayload.count;
    });

    return result;
  } catch (error) {
    console.error("Failed to add game results:", error);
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
    console.error("Failed to get the game result:", error);
    return null;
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

import { prisma } from "../lib/prisma";
import { GameResultResponse } from "../types/game-result";
import {
  Move,
  GameResult,
  Result,
  PrismaClient,
} from "../generated/prisma/client";
import { upsertPlayersFromGameResults } from "./player-service";
import { PrismaClientTx } from "../types/prisma-client";

export function sanitizeGameResults(results: GameResultResponse[]) {
  const validMoves: string[] = Object.values(Move);

  const invalidStringValue = (value: any) =>
    !value || typeof value !== "string" || value.trim() === "";

  const invalidTimestamp = (timestamp: any) =>
    !timestamp || isNaN(new Date(timestamp).getTime());

  const sanitizedResults = results.filter((result) => {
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

    // Normalize and validate moves
    const playerAMove = result.playerA.played?.toUpperCase();
    const playerBMove = result.playerB.played?.toUpperCase();

    if (!playerAMove || !validMoves.includes(playerAMove)) {
      console.warn(
        `[Sanitize] Invalid playerA move in game ${result.gameId}: ${result.playerA.played}`,
      );
      return false;
    }

    if (!playerBMove || !validMoves.includes(playerBMove)) {
      console.warn(
        `[Sanitize] Invalid playerB move in game ${result.gameId}: ${result.playerB.played}`,
      );
      return false;
    }

    // Normalize moves to enum values
    result.playerA.played = Move[playerAMove as keyof typeof Move];
    result.playerB.played = Move[playerBMove as keyof typeof Move];

    // Must have a valid timestamp
    if (invalidTimestamp(result.time)) {
      console.warn(
        `[Sanitize] Invalid timestamp for game ${result.gameId}: ${result.time}`,
      );
      return false;
    }

    return true;
  });

  if (sanitizedResults.length === 0) {
    console.warn("[Sanitize] No valid game results after sanitization");
  }

  if (sanitizedResults.length < results.length) {
    console.info(
      `[Sanitize] Filtered out ${results.length - sanitizedResults.length} invalid entries`,
    );
  }

  return sanitizedResults;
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
    await upsertPlayersFromGameResults(data, prismaClient);

    const gameResultpayload = await prismaClient.gameResult.createMany({
      data: data,
      skipDuplicates: true,
    });

    return gameResultpayload.count;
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

import { Move } from "../generated/prisma/enums";
import { GameResultResponse } from "../types/game-result";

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
    const toMove = (played: unknown) =>
      typeof played === "string" ? played.toUpperCase() : undefined;
    const playerAMove = toMove(result.playerA.played);
    const playerBMove = toMove(result.playerB.played);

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

    // Normalize and validate timestamp
    result.time = normalizeTimestamp(result.time);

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

function normalizeTimestamp(timestamp: any) {
  const numeric = typeof timestamp === "number" ? timestamp : Number(timestamp);

  // Convert Unix timestamp seconds to ms if applicable
  if (!Number.isNaN(numeric) && Number.isFinite(numeric)) {
    return numeric < 1e12 ? numeric * 1000 : numeric;
  }

  return timestamp;
}

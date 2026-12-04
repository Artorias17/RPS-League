import { generateGamesForHour } from "./game-generator";
import { floorToHour, HOUR_MS } from "../constants";
import { GameResult } from "../types/game-result";

const HISTORY_DAYS = Number(process.env.HISTORY_DAYS ?? 7);
const HISTORY_LAG_HOURS = 2;

export class InvalidCursorError extends Error {}

function encodeCursor(hourStartMs: number) {
  const token = Buffer.from(`h:${hourStartMs}`).toString("base64url");
  return `/history?cursor=${token}`;
}

function decodeCursor(token: string) {
  const decoded = Buffer.from(token, "base64url").toString("utf8");
  const match = /^h:(\d+)$/.exec(decoded);
  const hourStartMs = match ? Number(match[1]) : NaN;

  if (!Number.isSafeInteger(hourStartMs) || hourStartMs % HOUR_MS !== 0) {
    throw new InvalidCursorError(`Invalid cursor: ${token}`);
  }
  return hourStartMs;
}

export function getHistoryPage(
  cursorToken: string | undefined,
  nowMs = Date.now(),
): { data: GameResult[]; cursor: string | null } {
  const newestHour = floorToHour(nowMs) - HISTORY_LAG_HOURS * HOUR_MS;
  const oldestHour = floorToHour(nowMs) - HISTORY_DAYS * 24 * HOUR_MS;

  const hourStart = cursorToken ? decodeCursor(cursorToken) : newestHour;

  if (hourStart > newestHour) {
    throw new InvalidCursorError(
      "Cursor points to a page that is not available yet",
    );
  }

  if (hourStart < oldestHour) return { data: [], cursor: null };

  const previousHour = hourStart - HOUR_MS;

  return {
    data: generateGamesForHour(hourStart).reverse(),
    cursor: previousHour >= oldestHour ? encodeCursor(previousHour) : null,
  };
}

import { GameResult } from "../generated/prisma/client";
import { prisma } from "../lib/prisma";
import {
  addGameResults,
  getEarliestDataCoverage,
  getGameResult,
  upsertDataCoverage,
} from "./game-service";
import { getGameResultsFromHistory } from "./legacy-api-service";

export async function seedGameResultsFromHistory() {
  const dataCoverage = await getEarliestDataCoverage();
  const someDataExists = !!dataCoverage;

  const earliestTimeInMsCovered = dataCoverage?.since.getTime() || Date.now();
  let cursor = "";

  const seedIntervalId = setInterval(async () => {
    try {
      const response = await getGameResultsFromHistory(cursor);

      if (!response.data || response.data.length === 0) {
        console.info("[INFO] No more historical data available.");
        clearInterval(seedIntervalId);
        return;
      }

      let gameResultInDb: GameResult | null = null;
      if (someDataExists) {
        gameResultInDb = await getGameResult(response.data[0].gameId);
      }

      const gameResultTimeStamps = response.data.map((x) =>
        new Date(x.time).getTime(),
      );
      const batchEarliestTimeInMs = Math.min(...gameResultTimeStamps);
      const batchLatestTimeInMs = Math.max(...gameResultTimeStamps);

      const commitCount = await prisma.$transaction(async (tx) => {
        const commitsMade = await addGameResults(response.data, tx);

        if (earliestTimeInMsCovered > batchEarliestTimeInMs) {
          await upsertDataCoverage(response.cursor, batchEarliestTimeInMs, tx);
        }

        return commitsMade;
      });

      cursor = gameResultInDb ? dataCoverage!.cursor : response.cursor;
      console.info(
        `[INFO] Fetched past game results from history. Received ${response.data.length}. Committed ${commitCount}. ` +
          `Coverage: ${new Date(batchEarliestTimeInMs).toISOString()} - ${new Date(batchLatestTimeInMs).toISOString()}`,
      );

      if (!cursor || !cursor.trim()) {
        console.info("[INFO] Historical seeding complete (cursor empty).");
        clearInterval(seedIntervalId);
      }
    } catch (error) {
      console.error("[ERROR] Failed to seed historical data:", error);
    }
  }, 10000);

  return seedIntervalId;
}

export function seedLatestGameResultsFromHistory() {
  const newHistoryFetchIntervalId = setInterval(async () => {
    try {
      const response = await getGameResultsFromHistory("");

      if (!response.data || response.data.length === 0) {
        console.info("[INFO] No new data from history endpoint.");
        return;
      }

      const commitCount = await addGameResults(response.data);

      const gameResultTimeStamps = response.data.map((x) =>
        new Date(x.time).getTime(),
      );
      const batchEarliestTimeInMs = Math.min(...gameResultTimeStamps);
      const batchLatestTimeInMs = Math.max(...gameResultTimeStamps);

      console.info(
        `[INFO] Fetched latest game results from history. Received ${response.data.length}. Committed ${commitCount}. ` +
          `Coverage: ${new Date(batchEarliestTimeInMs).toISOString()} - ${new Date(batchLatestTimeInMs).toISOString()}`,
      );
    } catch (error) {
      console.error("[ERROR] Failed to fetch latest game results:", error);
    }
  }, 3600000);

  return newHistoryFetchIntervalId;
}

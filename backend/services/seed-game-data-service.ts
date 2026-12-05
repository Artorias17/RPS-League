import { GameResult } from "../generated/prisma/client";
import { prisma } from "../lib/prisma";
import {
  addGameResults,
  getEarliestDataCoverage,
  getGameResult,
  upsertDataCoverage,
} from "./game-service";
import { getGameResultsFromHistory } from "./legacy-api-service";
import {
  createInitialSeedState,
  getCoverageTimingsAsString,
  getCursorId,
  moveToNextDataWindow,
  skipToEarliestAvailable,
} from "../utils/seed-state-helper";
import { getRetentionCutoff } from "../utils/retention";

export async function seedGameResultsFromHistory(
  interval: number,
  onlyLatest: boolean = false,
) {
  let dataCoverage = await getEarliestDataCoverage();
  const seedState = createInitialSeedState(dataCoverage);

  let isRunning = false;

  const seedIntervalId = setInterval(async function () {
    if (isRunning) return;
    isRunning = true;

    try {
      if (seedState.cursor === null) {
        console.info("[Seed Data] Historical seeding complete.");
        clearInterval(seedIntervalId);
        return;
      }

      if (
        !onlyLatest &&
        seedState.startTimeForCursor.getTime() < getRetentionCutoff().getTime()
      ) {
        console.info(
          "[Seed Data] Reached the retention cutoff. Historical seeding complete.",
        );
        clearInterval(seedIntervalId);
        return;
      }

      console.info(
        "[Seed Data] Fetching game results from history with " +
          `${getCursorId(seedState.cursor)}.`,
      );

      let response = await getGameResultsFromHistory(seedState.cursor);

      if (response.data && response.data.length > 0) {
        let gameResultInDb: GameResult | null = null;
        if (seedState.shouldCheckForExisting) {
          gameResultInDb = await getGameResult(response.data[0].gameId);
        }

        if (gameResultInDb) {
          if (onlyLatest) {
            console.info("[Seed Data] Overlapping Data. Already up to date.");
          } else {
            seedState.shouldCheckForExisting = false;
            skipToEarliestAvailable(seedState, dataCoverage!);

            console.info(
              "[Seed Data] Overlapping Data. Skipping over to the earliest cursor available.",
            );
          }
          return;
        }

        const commitCount = await prisma.$transaction(async (tx) => {
          const commitsMade = await addGameResults(response.data, tx);

          if (
            !dataCoverage?.since.getTime() ||
            dataCoverage?.since.getTime() >
              seedState.startTimeForCursor.getTime()
          ) {
            dataCoverage = await upsertDataCoverage(
              response.cursor,
              seedState.startTimeForCursor.getTime(),
              tx,
            );
          }

          return commitsMade;
        });

        console.info(
          `[Seed Data] Fetched past game results from history. Committed ${commitCount}.` +
            `\nCoverage: ${getCoverageTimingsAsString(seedState)}`,
        );

        const dataTimes = response.data.map((x) => new Date(x.time).getTime());
        const dataTimeStart = new Date(Math.min(...dataTimes)).toISOString();
        const dataTimeEnd = new Date(Math.max(...dataTimes)).toISOString();

        console.info(
          `[Seed Data] Data timestamp range ${dataTimeStart} - ${dataTimeEnd}.`,
        );
      }

      if (!onlyLatest) {
        moveToNextDataWindow(seedState, response.cursor);
      }
    } catch (error) {
      console.error("[ERROR] Failed to seed historical data:", error);
    } finally {
      isRunning = false;
    }
  }, interval);

  return seedIntervalId;
}

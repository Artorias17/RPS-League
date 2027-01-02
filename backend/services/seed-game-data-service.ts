import { setTimeout as sleep } from "node:timers/promises";
import { prisma } from "../lib/prisma";
import { addGameResults } from "./game-service";
import { getGameResultsFromHistory } from "./legacy-api-service";
import { getRetentionCutoff } from "../utils/retention";

const PAGE_DELAY_MS = Number(process.env.HISTORY_PAGE_DELAY_MS ?? 5000);

/**
 * Older games must not be saved again: they were added to the daily totals and
 * deleted, so nothing is left to stop them being counted twice.
 */
async function oldestGameToSave() {
  const { _max } = await prisma.playerDailyStats.aggregate({
    _max: { day: true },
  });
  const afterArchive = _max.day ? _max.day.getTime() + 86_400_000 : 0;
  return Math.max(getRetentionCutoff().getTime(), afterArchive);
}

/**
 * Walks history from the newest page back, one page every PAGE_DELAY_MS. A
 * failed page is retried. Without `stopAtStored` it goes all the way to the
 * oldest game worth keeping, which fills any holes. With it, it stops at the
 * first page that adds nothing new.
 */
export async function walkHistory(stopAtStored: boolean) {
  let cursor: string | null = "";

  while (cursor !== null) {
    await sleep(PAGE_DELAY_MS);

    try {
      const page = await getGameResultsFromHistory(cursor);
      const oldest = await oldestGameToSave();
      const wanted = page.data.filter(
        (x) => new Date(x.time).getTime() >= oldest,
      );
      const added = await prisma.$transaction((tx) =>
        addGameResults(wanted, tx),
      );
      console.info(`[Seed Data] Committed ${added} games from history.`);

      if (page.data.length && !wanted.length) break;
      if (stopAtStored && wanted.length && !added) break;
      cursor = page.cursor;
    } catch (error) {
      console.error("[ERROR] Failed to seed historical data:", error);
    }
  }

  console.info("[Seed Data] History walk complete.");
}

/**
 * Sweeps all of history once, then picks up new pages every `everyMs`. Returns
 * the interval for cleanup.
 */
export function startHistorySync(everyMs: number) {
  void walkHistory(false);

  let isRunning = false;
  return setInterval(async () => {
    if (isRunning) return;
    isRunning = true;
    await walkHistory(true);
    isRunning = false;
  }, everyMs);
}

import { Move, Result } from "../generated/prisma/client";
import { prisma } from "../lib/prisma";
import { getRetentionCutoff, RETENTION_DAYS } from "../utils/retention";

const RUN_EVERY_MS = 60 * 60 * 1000;

/**
 * Deletes games older than the retention cutoff and adds them to each
 * player's PlayerDailyStats row for that UTC day.
 */
export async function archiveOldGameResults(cutoff = getRetentionCutoff()) {
  const [{ games }] = await prisma.$queryRaw<{ games: bigint }[]>`
    WITH deleted AS (
      DELETE FROM "GameResult"
      WHERE "time" < ${cutoff}
      RETURNING "playerAName", "playerBName", "playerAMove", "playerBMove", "result",
        ("time" AT TIME ZONE 'UTC')::date AS "day"
    ),
    sides AS (
      SELECT "playerAName" AS "playerName", "day", "playerAMove" AS "move",
        CASE WHEN "result" = ${Result.PlayerA} THEN 1 ELSE 0 END AS w,
        CASE WHEN "result" = ${Result.PlayerB} THEN 1 ELSE 0 END AS l,
        CASE WHEN "result" = ${Result.Draw}    THEN 1 ELSE 0 END AS d
      FROM deleted
      UNION ALL
      SELECT "playerBName" AS "playerName", "day", "playerBMove" AS "move",
        CASE WHEN "result" = ${Result.PlayerB} THEN 1 ELSE 0 END AS w,
        CASE WHEN "result" = ${Result.PlayerA} THEN 1 ELSE 0 END AS l,
        CASE WHEN "result" = ${Result.Draw}    THEN 1 ELSE 0 END AS d
      FROM deleted
    ),
    archived AS (
      INSERT INTO "PlayerDailyStats"
        ("playerName", "day", wins, losses, draws, rock, paper, scissors,
         "createdAt", "updatedAt")
      SELECT "playerName", "day", SUM(w), SUM(l), SUM(d),
        COUNT(*) FILTER (WHERE "move" = ${Move.ROCK}),
        COUNT(*) FILTER (WHERE "move" = ${Move.PAPER}),
        COUNT(*) FILTER (WHERE "move" = ${Move.SCISSORS}),
        NOW(), NOW()
      FROM sides
      GROUP BY "playerName", "day"
      ON CONFLICT ("playerName", "day") DO UPDATE SET
        wins = "PlayerDailyStats".wins + EXCLUDED.wins,
        losses = "PlayerDailyStats".losses + EXCLUDED.losses,
        draws = "PlayerDailyStats".draws + EXCLUDED.draws,
        rock = "PlayerDailyStats".rock + EXCLUDED.rock,
        paper = "PlayerDailyStats".paper + EXCLUDED.paper,
        scissors = "PlayerDailyStats".scissors + EXCLUDED.scissors,
        "updatedAt" = NOW()
    )
    SELECT COUNT(*) AS games FROM deleted
  `;

  return Number(games);
}

/** Archives once now, then every hour. Returns the interval for cleanup. */
export function startRetentionCleanup() {
  const run = async () => {
    try {
      const cutoff = getRetentionCutoff();
      const archived = await archiveOldGameResults(cutoff);
      if (archived > 0) {
        console.info(
          `[Retention] Archived ${archived} games played before ` +
            `${cutoff.toISOString()} (keeping ${RETENTION_DAYS} days).`,
        );
      }
    } catch (error) {
      console.error("[Retention] Failed to archive old game results:", error);
    }
  };

  void run();
  return setInterval(run, RUN_EVERY_MS);
}

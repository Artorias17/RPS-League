// Number of days of individual game results to keep. Older games are folded
// into PlayerDailyStats and deleted.
export const RETENTION_DAYS = Number(process.env.RETENTION_DAYS ?? 30);

/**
 * Start of the UTC day RETENTION_DAYS ago. Games before this are archived.
 * Day-aligned, so each archived day is complete.
 */
export function getRetentionCutoff(now = new Date()) {
  const cutoff = new Date(now);
  cutoff.setUTCHours(0, 0, 0, 0);
  cutoff.setUTCDate(cutoff.getUTCDate() - RETENTION_DAYS);
  return cutoff;
}

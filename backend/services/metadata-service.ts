import { fetchLatestHistoryEveryMs, serverStartedAt } from "..";
import { prisma } from "../lib/prisma";
import { Metadata } from "../types/metadata";

export function getMetaData() {
  return prisma.$transaction(async (tx) => {
    const [timeAgg, archivedAgg, playerTotals, latestFetched, totalPlayers] =
      await Promise.all([
        tx.gameResult.aggregate({
          _min: { time: true },
          _max: { time: true },
        }),
        tx.playerDailyStats.aggregate({ _min: { day: true } }),
        tx.player.aggregate({
          _sum: { wins: true, losses: true, draws: true },
        }),
        tx.gameResult.findFirst({
          orderBy: { createdAt: "desc" },
          select: { createdAt: true },
        }),
        tx.player.count(),
      ]);

    const earliestTimes = [
      archivedAgg._min.day?.getTime(),
      timeAgg._min.time?.getTime(),
    ].filter((time) => time !== undefined);

    // Player totals include archived games; each game counts for two players
    const { wins, losses, draws } = playerTotals._sum;
    const totalGames = ((wins ?? 0) + (losses ?? 0) + (draws ?? 0)) / 2;

    return {
      earliestTime: earliestTimes.length
        ? Math.min(...earliestTimes)
        : undefined,
      latestTime: timeAgg._max.time?.getTime(),
      totalGames,
      totalPlayers,
      latestFetchedAt: latestFetched?.createdAt.getTime() || null,
      // The hourly fetch is a setInterval from server start: the next whole interval
      nextFetchAt:
        serverStartedAt.getTime() +
        (Math.floor(
          (Date.now() - serverStartedAt.getTime()) / fetchLatestHistoryEveryMs,
        ) +
          1) *
          fetchLatestHistoryEveryMs,
    } as Metadata;
  });
}

import { fetchLatestHistoryEveryMs, serverStartedAt } from "..";
import { prisma } from "../lib/prisma";
import { Metadata } from "../types/metadata";

export function getMetaData() {
  return prisma.$transaction(async (tx) => {
    const [timeAgg, latestFetched, totalPlayers] = await Promise.all([
      tx.gameResult.aggregate({
        _min: { time: true },
        _max: { time: true },
        _count: { gameId: true },
      }),
      tx.gameResult.findFirst({
        orderBy: { createdAt: "desc" },
        select: { createdAt: true },
      }),
      tx.player.count(),
    ]);
    return {
      earliestTime: timeAgg._min.time?.getTime(),
      latestTime: timeAgg._max.time?.getTime(),
      totalGames: timeAgg._count.gameId,
      totalPlayers,
      latestFetchedAt: latestFetched?.createdAt.getTime() || null,
      nextFetchAt: new Date(
        serverStartedAt.getTime() + fetchLatestHistoryEveryMs,
      ).getTime(),
    } as Metadata;
  });
}

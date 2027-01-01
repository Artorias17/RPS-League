export type GameResultsFilter = {
  /** Inclusive; the frontend sends the start of a UTC day (00:00:00.000). */
  startDate?: Date;
  /** Inclusive; the frontend sends the end of a UTC day (23:59:59.999). */
  endDate?: Date;
  cursor?: {
    nextId: string;
    createdBefore: Date;
  };
  player?: string;
};

export type LeaderboardSort = "wins" | "rate";

export type PlayerLeaderboardFilter = Omit<GameResultsFilter, "player"> & {
  sort?: LeaderboardSort;
};

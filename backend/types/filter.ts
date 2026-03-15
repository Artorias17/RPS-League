export type GameResultsFilter = {
  startDate?: Date;
  endDate?: Date;
  cursor?: {
    nextId: string;
    createdBefore: Date;
  };
  player?: string;
};

export type PlayerLeaderboardFilter = Omit<GameResultsFilter, "player">;

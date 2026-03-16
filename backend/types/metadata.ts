export type Metadata = {
  earliestTime: Date | null;
  latestTime: Date | null;
  totalGames: number;
  totalPlayers: number;
  latestFetchedAt: number | null;
  nextFetchAt: number;
};

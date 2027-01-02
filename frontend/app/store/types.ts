import type { Move } from "~/constants/moves";
import type { Result } from "~/constants/result";

export interface PaginatedData<T> {
  data: T[];
  cursor: string | null;
}

export type GameResult = {
  gameId: string;
  result: Result;
  time: string;
  playerAMove: Move;
  playerBMove: Move;
  playerAName: string;
  playerBName: string;
};

export type PaginatedGameResults = PaginatedData<GameResult>;

export type Player = {
  name: string;
  rank: number;
  wins: number;
  losses: number;
  draws: number;
  matches: number;
};

export type PlayerStats = Player & {
  rock: number;
  paper: number;
  scissors: number;
};

export type PaginatedLeaderboard = PaginatedData<Player>;

export type Metadata = {
  earliestTime: number;
  latestTime: number;
  totalGames: number;
  totalPlayers: number;
  latestFetchedAt: number;
  nextFetchAt: number;
};

export type Look = {
  hairstyle: string;
  /** Pairs of [colour in the art, colour to draw instead] */
  recolors: [string, string][];
};

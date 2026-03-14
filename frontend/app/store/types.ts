import type { Move } from "~/constants/moves";
import type { Result } from "~/constants/result";

export interface PaginatedData<T> {
  data: T[];
  cursor: string | null;
}

export type GameResult = {
  id: string;
  result: Result;
  gameId: string;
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

export type PaginatedLeaderboard = PaginatedData<Player>;

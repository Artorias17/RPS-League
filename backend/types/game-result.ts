import { GameResult, Move } from "../generated/prisma/client";

export type GameResultResponse = {
  type: string;
  gameId: string;
  time: number | string;
  playerA: {
    name: string;
    played: Move;
  };
  playerB: {
    name: string;
    played: Move;
  };
};

export type HistoryResponse = {
  data: GameResultResponse[];
  cursor: string | null;
};

export type GameResultDTO = Omit<
  GameResult,
  "time" | "createdAt" | "updatedAt"
> & {
  time: number;
};

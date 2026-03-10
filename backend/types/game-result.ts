import type { Move } from "./moves";

export type GameResult = {
  type: string;
  gameId: string;
  time: number;
  playerA: {
    name: string;
    played: Move;
  };
  playerB: {
    name: string;
    played: Move;
  };
};

import type { GameResult } from "./game-result";

export type HistoryResponse = {
  data: GameResult[];
  cursor: string;
};

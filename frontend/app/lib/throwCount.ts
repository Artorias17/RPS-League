import type { Move } from "~/constants/moves";
import type { PlayerStats } from "~/store/types";

export const throwCount = (stats: PlayerStats, move: Move) =>
  stats[move.toLowerCase() as "rock" | "paper" | "scissors"];

import { Move } from "~/constants/moves";

// Second, first, third: the order they stand in
export const PODIUM = [
  { place: 1, move: Move.PAPER, mood: "idle", height: 150, delay: 0.12 },
  { place: 0, move: Move.ROCK, mood: "win", height: 200, delay: 0.24 },
  { place: 2, move: Move.SCISSORS, mood: "idle", height: 124, delay: 0 },
] as const;

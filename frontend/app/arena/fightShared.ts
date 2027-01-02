// What every part of the fight needs: its types, timings and who beats what.
import { Move } from "~/constants/moves";

export type Side = "L" | "R";
export const SIDES: Side[] = ["L", "R"];

export type FightMatch = {
  /** What picks each player's look */
  lookA: string;
  moveA: Move;
  lookB: string;
  moveB: Move;
  gameId: string;
};

// When each part starts, in seconds
export const BEAT = 0.45; // one step of the count
export const SHOOT_AT = BEAT * 3;
export const THROW_AT = SHOOT_AT + 0.16; // items leave the hands
export const CLASH_AT = THROW_AT + 0.34;
export const GUST_AT = CLASH_AT + 0.44;
export const RESULT_AT = GUST_AT + 0.52;

const BEATS: Record<Move, Move> = {
  [Move.ROCK]: Move.SCISSORS,
  [Move.PAPER]: Move.ROCK,
  [Move.SCISSORS]: Move.PAPER,
};

export function outcomeOf({ moveA, moveB }: FightMatch) {
  const aWins = BEATS[moveA] === moveB;
  return {
    /** The side that won, unless it is a draw */
    winner: moveA === moveB ? undefined : ((aWins ? "L" : "R") as Side),
    /** The winning move, or in a draw the move both threw */
    winningMove: aWins ? moveA : moveB,
  };
}

export type Outcome = ReturnType<typeof outcomeOf>;

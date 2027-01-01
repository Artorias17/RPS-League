export enum Move {
  ROCK = "ROCK",
  PAPER = "PAPER",
  SCISSORS = "SCISSORS",
}

export const moves = [Move.ROCK, Move.PAPER, Move.SCISSORS];

/** "ROCK" as "Rock" */
export const moveLabel = (move: Move) => move[0] + move.slice(1).toLowerCase();

export type Mood = "idle" | "win" | "lose";

// Frame numbers in the "items" sheet of arena/sprites.js
export const moveFrames: Record<Move, Record<Mood, number>> = {
  ROCK: { idle: 0, win: 7, lose: 8 },
  PAPER: { idle: 1, win: 9, lose: 10 },
  SCISSORS: { idle: 2, win: 11, lose: 6 },
};

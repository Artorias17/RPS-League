import { Player } from "../generated/prisma/client";

export type PlayerDTO = Omit<Player, "createdAt" | "updatedAt"> & {
  rank: number;
  matches: number;
};

export type PlayerTotals = {
  wins: number;
  losses: number;
  draws: number;
  rock: number;
  paper: number;
  scissors: number;
};

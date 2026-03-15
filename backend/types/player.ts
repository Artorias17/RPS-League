import { Player } from "../generated/prisma/client";

export type PlayerDTO = Omit<Player, "createdAt" | "updatedAt"> & {
  rank: number;
  matches: number;
};

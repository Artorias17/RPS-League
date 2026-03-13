import {
  GameResult,
  Player,
  Result,
  PrismaClient,
  Prisma,
} from "../generated/prisma/client";
import { prisma } from "../lib/prisma";
import { PrismaClientTx } from "../types/prisma-client";

export async function upsertPlayersFromGameResults(
  results: GameResult[],
  prismaClient: PrismaClientTx | PrismaClient = prisma,
) {
  const playerNameSet = new Set<string>(
    results.map((x) => [x.playerAName, x.playerBName]).flat(),
  );

  let players = Object.fromEntries(
    Array.from(playerNameSet.values(), (name) => [
      name,
      {
        name,
        wins: 0,
        draws: 0,
        losses: 0,
      } as Player,
    ]),
  ) as Record<string, Player>;

  results.forEach((x) => {
    if (x.result == Result.Draw) {
      players[x.playerAName].draws++;
      players[x.playerBName].draws++;
    } else if (x.result == Result.PlayerA) {
      players[x.playerAName].wins++;
      players[x.playerBName].losses++;
    } else if (x.result == Result.PlayerB) {
      players[x.playerAName].losses++;
      players[x.playerBName].wins++;
    }
  });

  // Single bulk upsert query using parameterized SQL
  const playerValues = Object.values(players);

  if (playerValues.length == 0) return 0;

  try {
    // Build parameterized VALUES clauses
    const values = playerValues.map(
      (x) =>
        Prisma.sql`(${x.name}, ${x.wins}, ${x.draws}, ${x.losses}, NOW(), NOW())`,
    );

    // EXCLUDED is a PostgreSQL-specific keyword that refers
    // to the row that was attempted to be inserted.
    const upsertedPlayerCount = await prismaClient.$executeRaw`
      INSERT INTO "Player" (name, wins, draws, losses, "createdAt", "updatedAt")
      VALUES ${Prisma.join(values)}
      ON CONFLICT (name) 
      DO UPDATE SET
        wins = "Player".wins + EXCLUDED.wins,
        draws = "Player".draws + EXCLUDED.draws,
        losses = "Player".losses + EXCLUDED.losses,
        "updatedAt" = NOW()
    `;

    return upsertedPlayerCount;
  } catch (error) {
    console.error("[Error] Failed to upsert players:", error);
    throw error;
  }
}

export async function addPlayersFromGameResults(
  results: GameResult[],
  prismaClient: PrismaClientTx | PrismaClient = prisma,
) {
  const playerNameSet = new Set<string>(
    results.map((x) => [x.playerAName, x.playerBName]).flat(),
  );

  let players = Array.from(
    playerNameSet.values(),
    (name) =>
      ({
        name,
        wins: 0,
        draws: 0,
        losses: 0,
      }) as Player,
  );

  if (players.length == 0) return 0;

  try {
    const playersAddedPayload = await prismaClient.player.createMany({
      data: players,
      skipDuplicates: true,
    });

    return playersAddedPayload.count;
  } catch (error) {
    console.error("[Error] Failed to insert players:", error);
    throw error;
  }
}

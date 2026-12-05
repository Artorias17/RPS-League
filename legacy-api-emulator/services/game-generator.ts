import { uniformInt } from "pure-rand/distribution/uniformInt";
import { xoroshiro128plus } from "pure-rand/generator/xoroshiro128plus";
import { customRandom, urlAlphabet } from "nanoid";
import { GameResult } from "../types/game-result";
import { HOUR_MS, INVALID_MOVES, PLAYERS, VALID_MOVES } from "../constants";

const SEED = Number(process.env.SEED) || 42;
const GAMES_PER_HOUR = Number(process.env.GAMES_PER_HOUR) || 300;

const GAME_INTERVAL_MS = HOUR_MS / GAMES_PER_HOUR;

type Rng = ReturnType<typeof xoroshiro128plus>;

const pick = <T>(rng: Rng, items: T[]) =>
  items[uniformInt(rng, 0, items.length - 1)];

function generateGame(rng: Rng, gameTime: number): GameResult {
  const playerA = pick(rng, PLAYERS);
  const playerB = pick(rng, PLAYERS);
  // About 1 in 10 game has an invalid move by a player
  const moveA =
    uniformInt(rng, 1, 10) === 1
      ? pick(rng, INVALID_MOVES)
      : pick(rng, VALID_MOVES);

  const moveB =
    uniformInt(rng, 1, 10) === 1
      ? pick(rng, INVALID_MOVES)
      : pick(rng, VALID_MOVES);

  const time =
    uniformInt(rng, 1, 10) === 1
      ? uniformInt(rng, 1, 2) === 1
        ? Math.floor(gameTime / 1000)
        : new Date(gameTime).toISOString()
      : gameTime;

  const seededNanoid = customRandom(urlAlphabet, 21, (bytes) =>
    Uint8Array.from({ length: bytes }, () => uniformInt(rng, 0, 255)),
  );

  return {
    type: "GAME_RESULT",
    gameId: seededNanoid(uniformInt(rng, 18, 24)),
    time,
    playerA: { name: playerA, played: moveA },
    playerB: { name: playerB, played: moveB },
  };
}

export function generateGamesForHour(hourStartMs: number): GameResult[] {
  const rng = xoroshiro128plus(SEED + hourStartMs / HOUR_MS);

  return Array.from({ length: GAMES_PER_HOUR }, (_, i) => {
    // Game i is played somewhere in the middle 80% of its own window.
    const gameTime =
      hourStartMs +
      i * GAME_INTERVAL_MS +
      uniformInt(rng, GAME_INTERVAL_MS * 0.1, GAME_INTERVAL_MS * 0.9);
    return generateGame(rng, gameTime);
  });
}

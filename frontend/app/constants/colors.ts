import { Move } from "./moves";

export const colors = {
  ink: "#231942",
  page: "#f1edff",
  violet: "#5b3fd6",
  violetDeep: "#4a30bd",
  lilac: "#bbadf0",
  gold: "#ffd02e",
  live: "#e0245e",
  white: "#ffffff",
};

export const moveColors = {
  [Move.ROCK]: { full: "#ff9142", pale: "#ffdfc8" },
  [Move.PAPER]: { full: "#4db5ff", pale: "#cde9ff" },
  [Move.SCISSORS]: { full: "#ff7aa8", pale: "#ffd6e4" },
};

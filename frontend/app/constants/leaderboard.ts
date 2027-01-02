import { colors } from "~/constants/colors";

export const PARTS = [
  { label: "Wins", key: "wins", color: colors.violet },
  { label: "Draws", key: "draws", color: colors.lilac },
  { label: "Losses", key: "losses", color: colors.ink },
] as const;

export const SORTS = [
  { label: "Most wins", value: "wins" },
  { label: "Best win rate", value: "rate" },
] as const;

import { colors } from "~/constants/theme";

export const CONFETTI = Array.from({ length: 26 }, (_, k) => ({
  left: `${2 + ((k * 37) % 56)}%`,
  size: 10 + (k % 3) * 5,
  color: [colors.gold, colors.white, colors.violet, colors.ink][k % 4],
}));

export const pixel = (n: number) => `calc(${n} * var(--u))`;
export const hidden = { position: "absolute", visibility: "hidden" } as const;

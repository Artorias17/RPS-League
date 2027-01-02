import { colors } from "~/constants/colors";

export const CONFETTI = Array.from({ length: 26 }, (_, k) => ({
  left: `${2 + ((k * 37) % 56)}%`,
  size: 10 + (k % 3) * 5,
  color: [colors.gold, colors.white, colors.violet, colors.ink][k % 4],
}));

// When each part of a fight starts, in seconds
export const BEAT = 0.45;
export const SHOOT_AT = BEAT * 3;
export const THROW_AT = SHOOT_AT + 0.16; // items leave the hands
export const CLASH_AT = THROW_AT + 0.34;
export const GUST_AT = CLASH_AT + 0.44;
export const RESULT_AT = GUST_AT + 0.52;

/** The shortest time a result stays up before the next match starts. */
export const RESULT_HOLD_MS = 1200;

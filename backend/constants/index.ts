export const MAX_PAGE_SIZE = 100;

// Players with fewer matches rank below everyone else in "Best win rate"
export const MIN_MATCHES_FOR_RATE = Number(
  process.env.MIN_MATCHES_FOR_RATE ?? 5,
);

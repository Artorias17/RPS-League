export function calculateWinRate(wins: number, matches: number): number {
  if (matches === 0) return 0;
  return Math.round((wins / matches) * 100);
}

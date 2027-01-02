export enum Result {
  Draw = "Draw",
  PlayerA = "PlayerA",
  PlayerB = "PlayerB",
}

export type MatchPlayer = Result.PlayerA | Result.PlayerB;
export const MATCH_PLAYERS: MatchPlayer[] = [Result.PlayerA, Result.PlayerB];

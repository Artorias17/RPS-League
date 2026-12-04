export type GameResult = {
  type: "GAME_RESULT";
  gameId: string;
  time: number | string;
  playerA: {
    name: string;
    played: string;
  };
  playerB: {
    name: string;
    played: string;
  };
};

import { Response } from "express";
import { GameResultDTO, GameResultResponse } from "../types/game-result";
import { getGameResultState } from "./game-service";

const sseClients = new Set<Response>();

function removeSseClient(response: Response) {
  sseClients.delete(response);
  if (!response.writableEnded) {
    response.end();
  }
}

export function addSseClients(response: Response) {
  sseClients.add(response);
  response.on("close", () => sseClients.delete(response));
  response.on("error", () => removeSseClient(response));
}

export function broadcastGameResult(gameResult: GameResultResponse) {
  const dto: GameResultDTO = {
    gameId: gameResult.gameId,
    time: new Date(gameResult.time).toUTCString(),
    playerAName: gameResult.playerA.name,
    playerAMove: gameResult.playerA.played,
    playerBName: gameResult.playerB.name,
    playerBMove: gameResult.playerB.played,
    result: getGameResultState(
      gameResult.playerA.played,
      gameResult.playerB.played,
    ),
  };

  const payload = `data: ${JSON.stringify(dto)}\n\n`;
  for (const client of sseClients) {
    try {
      const isDrained = client.write(payload, (error) => {
        if (error) {
          console.error(
            `[Error] Failed to stream the game result to the client: ${error}.`,
          );
          removeSseClient(client);
        }
      });

      if (!isDrained) {
        console.error(
          "[Error] SSE client is too slow to receive game results and will be disconnected.",
        );
        removeSseClient(client);
      }
    } catch {
      removeSseClient(client);
    }
  }
}

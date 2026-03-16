import { Response } from "express";
import { GameResultDTO, GameResultResponse } from "../types/game-result";
import { getGameResultState } from "./game-service";
import { subscribeLiveGameResults } from "./legacy-api-service";
import { EventSource } from "eventsource";

const sseClients = new Set<Response>();
let eventSource: null | EventSource;

function removeSseClient(response: Response) {
  sseClients.delete(response);

  if (!sseClients.size) {
    eventSource?.close();
    eventSource = null;
    console.info(
      `[SSE Relay] Closed SSE connection to the live endpoint at ${new Date().toISOString()}.`,
    );
  }

  if (!response.writableEnded) {
    response.end();
  }
}

export function addSseClient(response: Response) {
  if (!sseClients.size) {
    eventSource = subscribeLiveGameResults();
    console.info(
      `[SSE Relay] Started an SSE connection to the live endpoint at ${new Date().toISOString()}.`,
    );
  }

  sseClients.add(response);
  response.on("close", () => removeSseClient(response));
  response.on("error", () => removeSseClient(response));
}

export function broadcastGameResult(gameResult: GameResultResponse) {
  const dto: GameResultDTO = {
    gameId: gameResult.gameId,
    time: new Date(gameResult.time).getTime(),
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

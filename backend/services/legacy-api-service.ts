import { BASE_URL, endpoints } from "../constants/legacy-api";
import { GameResultResponse, HistoryResponse } from "../types/game-result";
import { EventSource } from "eventsource";
import { addGameResults } from "./game-service";
import { broadcastGameResult } from "./sse-relay-service";

const headers: HeadersInit = {
  Authorization: `Bearer ${process.env.PAT ?? ""}`,
};

export async function getGameResultsFromHistory(cursor: string) {
  let historyEndpoint = endpoints.history;

  if (cursor && cursor.trim()) {
    historyEndpoint = BASE_URL + cursor.trim();
  }

  let response = await fetch(historyEndpoint, { headers });
  let history: HistoryResponse = await response.json();

  return history;
}

export function subscribeLiveGameResults() {
  const es = new EventSource(endpoints.live, {
    fetch: (input, init) =>
      fetch(input, {
        ...init,
        headers: headers,
      }),
  });

  es.onopen = () => console.info("[INFO] Live streaming game results...");
  es.onmessage = (event) => {
    console.info("[INFO] Received new game results...");
    const gameResult = JSON.parse(event.data) as GameResultResponse;
    addGameResults([gameResult]);
    broadcastGameResult(gameResult);
  };

  es.onerror = (error) => {
    console.error(
      `[ERROR] Error with live streaming game results: ${error}. Will auto-reconnect.`,
    );
  };

  return es;
}

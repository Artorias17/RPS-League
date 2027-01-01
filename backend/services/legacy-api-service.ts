import { BASE_URL, endpoints } from "../constants/legacy-api";
import { GameResultResponse, HistoryResponse } from "../types/game-result";
import { EventSource } from "eventsource";
import { broadcastGameResult } from "./sse-relay-service";
import { sanitizeGameResults } from "../utils/game-result-sanitizer";

const headers: HeadersInit = {
  Authorization: `Bearer ${process.env.LEGACY_API_PAT ?? ""}`,
};

export async function getGameResultsFromHistory(cursor: string = "") {
  let historyEndpoint = endpoints.history;

  if (cursor && cursor.trim()) {
    historyEndpoint = BASE_URL + cursor.trim();
  }

  let response = await fetch(historyEndpoint, { headers });
  let history: HistoryResponse = await response.json();

  console.info(`[History API] Received ${history.data.length} game results.`);

  history.data = sanitizeGameResults(history.data);

  return history;
}

export function subscribeLiveGameResults() {
  const es = new EventSource(endpoints.live, {
    fetch: async (input, init) => {
      const response = await fetch(input, { ...init, headers: headers });
      // EventSource gives up for good on an error status, but retries a failed fetch
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response;
    },
  });

  es.onopen = () => console.info("[Live API] Live streaming game results...");
  es.onmessage = (event) => {
    console.info("[Live API] Received a new live game result");
    let gameResult = JSON.parse(event.data) as GameResultResponse;
    const sanitizedGameResult = sanitizeGameResults([gameResult])[0];
    if (!sanitizedGameResult) return;

    console.info("[Live API] Broadcasting a new live game result...");
    broadcastGameResult(sanitizedGameResult);
  };

  es.onerror = (error) => {
    console.error(
      `[ERROR] Error with live streaming game results: ${error.message}` +
        " \nAuto-reconnecting...",
    );
  };

  return es;
}

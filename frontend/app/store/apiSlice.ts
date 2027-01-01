import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  type Metadata,
  type GameResult,
  type PaginatedGameResults,
  type PaginatedLeaderboard,
  type PlayerStats,
} from "./types";
import { defaultPageSize, pageSizes } from "~/constants/pageSize";

export type ApiSearchParams = {
  timeStart?: number;
  timeEnd?: number;
  pageSize: number;
  playerName?: string;
  sort?: "wins" | "rate";
};

export const ApiSearchParamsKeys = Object.keys({
  timeStart: undefined,
  timeEnd: undefined,
  pageSize: defaultPageSize,
  playerName: undefined,
  sort: undefined,
} as ApiSearchParams);

export type LiveFeed = {
  /** Newest first */
  results: GameResult[];
  connected: boolean;
  /** The connection failed and has not come back */
  lost: boolean;
};

// Same-origin proxy route
const BASE_API_URL = "/api";

export const api = createApi({
  baseQuery: fetchBaseQuery({ baseUrl: BASE_API_URL }),
  tagTypes: [
    "MetaData",
    "Leaderboard",
    "PlayerNames",
    "PlayerStats",
    "GameResults",
  ],
  endpoints: (builder) => ({
    streamLiveGameResults: builder.query<LiveFeed, void>({
      queryFn: () => ({
        data: { results: [], connected: false, lost: false },
      }),
      onCacheEntryAdded: async (
        arg,
        { updateCachedData, cacheDataLoaded, cacheEntryRemoved },
      ) => {
        await cacheDataLoaded;

        let es: EventSource;
        let retry: ReturnType<typeof setTimeout> | undefined;

        const setConnected = (connected: boolean) =>
          updateCachedData((draft) => {
            draft.connected = connected;
            draft.lost = !connected;
          });

        const connect = () => {
          es = new EventSource(`${BASE_API_URL}/games/live`);
          es.onopen = () => setConnected(true);
          es.onmessage = (event) => {
            const game = JSON.parse(event.data) as GameResult;
            updateCachedData(({ results }) => {
              if (results.some((x) => x.gameId === game.gameId)) return;
              results.unshift(game);
              if (results.length > Math.max(...pageSizes)) results.pop();
            });
          };
          es.onerror = () => {
            setConnected(false);
            // The browser retries a dropped stream, but not a refused one
            if (es.readyState === EventSource.CLOSED) {
              retry = setTimeout(connect, 3000);
            }
          };
        };
        connect();

        await cacheEntryRemoved;
        clearTimeout(retry);
        es!.close();
      },
    }),
    getGameResults: builder.infiniteQuery<
      PaginatedGameResults,
      ApiSearchParams,
      string | null
    >({
      query: ({ queryArg, pageParam }) => ({
        url: "/games",
        params: {
          ...queryArg,
          cursor: pageParam,
        },
      }),
      infiniteQueryOptions: {
        initialPageParam: "",
        getNextPageParam: (results) => results.cursor ?? undefined,
      },
      providesTags: (result, error, arg) => [
        {
          type: "GameResults" as const,
          id: JSON.stringify(arg, ApiSearchParamsKeys),
        },
      ],
    }),
    getGamePlayers: builder.query<string[], void>({
      query: () => ({
        url: "/players",
      }),
      providesTags: () => [{ type: "PlayerNames" as const, id: "LIST" }],
    }),
    getGamePlayerStats: builder.query<
      PlayerStats,
      { name: string; timeStart: number; timeEnd: number }
    >({
      query: ({ name, ...params }) => ({
        url: `/players/${encodeURIComponent(name)}/stats`,
        params,
      }),
      providesTags: () => [{ type: "PlayerStats", id: "LIST" }],
    }),
    getLeaderboard: builder.infiniteQuery<
      PaginatedLeaderboard,
      ApiSearchParams,
      string | null
    >({
      query: ({ queryArg, pageParam }) => ({
        url: "/players/leaderboard",
        params: {
          ...queryArg,
          cursor: pageParam,
        },
      }),
      infiniteQueryOptions: {
        initialPageParam: "",
        getNextPageParam: (results) => results.cursor ?? undefined,
      },
      providesTags: (data) => [{ type: "Leaderboard" as const, id: "LIST" }],
    }),
    getMetaData: builder.query<Metadata, void>({
      query: () => ({
        url: "/metadata",
      }),
      providesTags: (data) => {
        return data
          ? [{ type: "MetaData" as const, id: data.nextFetchAt }]
          : [{ type: "MetaData" as const }];
      },
      // Runs after every fetch, so each refresh schedules the next
      onQueryStarted: async (arg, { queryFulfilled, dispatch }) => {
        // A failed fetch retries in a minute, so the refresh cycle never stops
        let delay = 60000;
        try {
          const { data } = await queryFulfilled;
          // A minute after the backend's next fetch
          delay += data.nextFetchAt - Date.now();
        } catch {}

        setTimeout(() => {
          dispatch(
            api.util.invalidateTags([
              "MetaData",
              { type: "PlayerNames" as const, id: "LIST" },
            ]),
          );
        }, delay);
      },
    }),
  }),
});

export const {
  useStreamLiveGameResultsQuery,
  useGetGameResultsInfiniteQuery,
  useGetGamePlayerStatsQuery,
  useGetGamePlayersQuery,
  useGetLeaderboardInfiniteQuery,
  useGetMetaDataQuery,
} = api;

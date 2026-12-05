import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  type Metadata,
  type GameResult,
  type PaginatedGameResults,
  type PaginatedLeaderboard,
  type Player,
} from "./types";
import { defaultPageSize, pageSizes } from "~/constants/pageSize";

export type ApiSearchParams = {
  timeStart?: number;
  timeEnd?: number;
  pageSize: number;
  playerName?: string;
};

export const ApiSearchParamsKeys = Object.keys({
  timeStart: undefined,
  timeEnd: undefined,
  pageSize: defaultPageSize,
  playerName: undefined,
} as ApiSearchParams);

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
    streamLiveGameResults: builder.query<GameResult[], void>({
      queryFn: () => ({ data: [] }),
      onCacheEntryAdded: async (
        arg,
        { updateCachedData, cacheDataLoaded, cacheEntryRemoved },
      ) => {
        await cacheDataLoaded;

        const es = new EventSource(`${BASE_API_URL}/games/live`);

        es.onmessage = (event) => {
          const newGameResult = JSON.parse(event.data) as GameResult;
          updateCachedData((draft) => {
            draft.unshift(newGameResult);
            if (draft.length > Math.max(...pageSizes)) {
              draft.pop();
            }
          });
        };

        es.onerror = () => es.close();

        await cacheEntryRemoved;
        es.close();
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
    getGamePlayerStats: builder.query<Player, string>({
      query: (name: string) => ({
        url: `/players/${name}/stats`,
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
        const { data } = await queryFulfilled;
        setTimeout(
          () => {
            dispatch(
              api.util.invalidateTags([
                { type: "MetaData" as const, id: data.nextFetchAt },
                { type: "PlayerNames" as const, id: "LIST" },
              ]),
            );
          },
          // Add delay of a minute
          data.nextFetchAt - Date.now() + 60000,
        );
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

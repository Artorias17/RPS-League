import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  type GameResult,
  type PaginatedGameResults,
  type PaginatedLeaderboard,
  type Player,
} from "./types";
import { pageSizes } from "~/constants/pageSize";

type ApiSearchParams = {
  timeStart: number;
  timeEnd: number;
  pageSize: number;
};

const BASE_API_URL = import.meta.env.VITE_BASE_API_URL;

export const api = createApi({
  baseQuery: fetchBaseQuery({ baseUrl: BASE_API_URL }),
  endpoints: (builder) => ({
    streamLiveGameResults: builder.query<GameResult[], void>({
      queryFn: () => ({ data: [] }),
      onCacheEntryAdded: async (
        arg,
        { updateCachedData, cacheDataLoaded, cacheEntryRemoved },
      ) => {
        await cacheDataLoaded;

        const es = new EventSource(`${BASE_API_URL}/live`);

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
      ApiSearchParams & { playerName?: string },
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
    }),
    getGamePlayers: builder.query<string[], string>({
      query: (name: string) => ({
        url: "/players",
        params: { name },
      }),
    }),
    getGamePlayerStats: builder.query<Player, string>({
      query: (name: string) => ({
        url: `/players/${name}/stats`,
      }),
    }),
    getLeaderboard: builder.infiniteQuery<
      PaginatedLeaderboard,
      ApiSearchParams,
      string | null
    >({
      query: ({ queryArg, pageParam }) => ({
        url: "/leaderboard",
        params: {
          ...queryArg,
          cursor: pageParam,
        },
      }),
      infiniteQueryOptions: {
        initialPageParam: "",
        getNextPageParam: (results) => results.cursor ?? undefined,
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
} = api;

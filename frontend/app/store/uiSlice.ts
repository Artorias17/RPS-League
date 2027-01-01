import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from ".";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.tz.setDefault("UTC");

type UIState = {
  leaderboard: {
    startDate: number;
    endDate: number;
    isSingleDayMode: boolean;
    currentPage: number;
    sort: "wins" | "rate";
  };
  player: {
    currentPage: number;
    searchedPlayer: string;
    startDate: number;
    endDate: number;
    isSingleDayMode: boolean;
  };
  results: {
    startDate: number;
    currentPage: number;
  };
  /** Each player's look in the arena, by name */
  looks: Record<string, string>;
  /** The match the arena last had on screen */
  lastShownGameId?: string;
};

export const ui = createSlice({
  name: "ui",
  initialState: {
    leaderboard: {
      startDate: dayjs.tz().startOf("day").valueOf(),
      endDate: dayjs.tz().endOf("day").valueOf(),
      isSingleDayMode: true,
      currentPage: 1,
      sort: "wins",
    },
    player: {
      currentPage: 1,
      searchedPlayer: "",
      isSingleDayMode: true,
      startDate: dayjs.tz().startOf("day").valueOf(),
      endDate: dayjs.tz().endOf("day").valueOf(),
    },
    results: {
      currentPage: 1,
      startDate: dayjs.tz().startOf("day").valueOf(),
    },
    looks: {},
  } as UIState,
  reducers: {
    setLeaderboardStartDate: (state, action: PayloadAction<number>) => {
      state.leaderboard.startDate = action.payload;
    },
    setLeaderboardEndDate: (state, action: PayloadAction<number>) => {
      state.leaderboard.endDate = action.payload;
    },
    setLeaderboardCurrentPage: (state, action: PayloadAction<number>) => {
      state.leaderboard.currentPage = action.payload;
    },
    setLeaderboardPageMode: (state, action: PayloadAction<boolean>) => {
      state.leaderboard.isSingleDayMode = action.payload;
    },
    setLeaderboardSort: (
      state,
      action: PayloadAction<UIState["leaderboard"]["sort"]>,
    ) => {
      state.leaderboard.sort = action.payload;
    },
    addLook: (state, action: PayloadAction<{ name: string; look: string }>) => {
      state.looks[action.payload.name] = action.payload.look;
    },
    setLastShownGameId: (state, action: PayloadAction<string>) => {
      state.lastShownGameId = action.payload;
    },
    setPlayerStartDate: (state, action: PayloadAction<number>) => {
      state.player.startDate = action.payload;
    },
    setPlayerEndDate: (state, action: PayloadAction<number>) => {
      state.player.endDate = action.payload;
    },
    setPlayerCurrentPage: (state, action: PayloadAction<number>) => {
      state.player.currentPage = action.payload;
    },
    setPlayerPageMode: (state, action: PayloadAction<boolean>) => {
      state.player.isSingleDayMode = action.payload;
    },
    setPlayerSearched: (state, action: PayloadAction<string>) => {
      state.player.searchedPlayer = action.payload;
    },
    setResultsCurrentPage: (state, action: PayloadAction<number>) => {
      state.results.currentPage = action.payload;
    },
    setResultsStartDate: (state, action: PayloadAction<number>) => {
      state.results.startDate = action.payload;
    },
  },
});

export const {
  setLeaderboardStartDate,
  setLeaderboardEndDate,
  setLeaderboardCurrentPage,
  setLeaderboardPageMode,
  setLeaderboardSort,
  addLook,
  setLastShownGameId,
  setPlayerStartDate,
  setPlayerEndDate,
  setPlayerCurrentPage,
  setPlayerPageMode,
  setPlayerSearched,
  setResultsCurrentPage,
  setResultsStartDate,
} = ui.actions;

export const selectLeaderboardUI = (state: RootState) => state.ui.leaderboard;
export const selectPlayerUI = (state: RootState) => state.ui.player;
export const selectResultsUI = (state: RootState) => state.ui.results;

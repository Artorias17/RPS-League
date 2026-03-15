import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from ".";

type UIState = {
  leaderboard: {
    startDate: number;
    endDate: number;
    isSingleDayMode: boolean;
    currentPage: number;
  };
  player: {
    currentPage: number;
    searchedPlayer: string;
  };
  results: {
    startDate: number;
    currentPage: number;
  };
};

export const ui = createSlice({
  name: "ui",
  initialState: {
    leaderboard: {
      startDate: new Date().getTime(),
      endDate: new Date().getTime(),
      isSingleDayMode: true,
      currentPage: 1,
    },
    player: {
      currentPage: 1,
      searchedPlayer: "",
    },
    results: {
      currentPage: 1,
      startDate: new Date().getTime(),
    },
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
    setPlayerCurrentPage: (state, action: PayloadAction<number>) => {
      state.player.currentPage = action.payload;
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
  setPlayerCurrentPage,
  setPlayerSearched,
  setResultsCurrentPage,
  setResultsStartDate,
} = ui.actions;

export const selectLeaderboardUI = (state: RootState) => state.ui.leaderboard;
export const selectPlayerUI = (state: RootState) => state.ui.player;
export const selectResultsUI = (state: RootState) => state.ui.results;

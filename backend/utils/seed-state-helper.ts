import { DataCoverage } from "../generated/prisma/client";
import { SeedState } from "../types/seed-state";

export function createInitialSeedState(dataCoverage: DataCoverage | null) {
  const startTimeForCursor = new Date();
  startTimeForCursor.setHours(startTimeForCursor.getHours() - 2, 0, 0, 0);

  const endTimeForCursor = new Date(startTimeForCursor.getTime());
  endTimeForCursor.setHours(endTimeForCursor.getHours() + 1);

  return {
    cursor: "",
    shouldCheckForExisting: !!dataCoverage,
    earliestTimeInMsCovered: dataCoverage?.since.getTime(),
    startTimeForCursor,
    endTimeForCursor,
  } as SeedState;
}

export function moveToNextDataWindow(state: SeedState, cursor: string) {
  state.cursor = cursor;
  state.startTimeForCursor.setHours(state.startTimeForCursor.getHours() - 1);
  state.endTimeForCursor.setHours(state.endTimeForCursor.getHours() - 1);
}

export function skipToEarliestAvailable(
  state: SeedState,
  dataCoverage: DataCoverage,
) {
  state.cursor = dataCoverage.cursor;

  state.startTimeForCursor = new Date(dataCoverage.since.getTime());
  state.startTimeForCursor.setHours(state.startTimeForCursor.getHours() - 1);

  state.endTimeForCursor = new Date(state.startTimeForCursor.getTime());
  state.endTimeForCursor.setHours(state.endTimeForCursor.getHours() + 1);
}

export function getCursorId(cursor: string) {
  return !cursor
    ? "[EMPTY CURSOR]"
    : cursor.substring(cursor.indexOf("cursor"));
}

export function getCoverageTimingsAsString(seedState: SeedState) {
  const start = new Date(seedState.startTimeForCursor).toISOString();
  const end = new Date(seedState.endTimeForCursor).toISOString();
  return `${start} - ${end}`;
}

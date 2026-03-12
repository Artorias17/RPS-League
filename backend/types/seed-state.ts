export type SeedState = {
  cursor: string;
  shouldCheckForExisting: boolean;
  earliestTimeInMsCovered?: number;
  startTimeForCursor: Date;
  endTimeForCursor: Date;
};

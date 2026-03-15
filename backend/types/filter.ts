export type GameResultsFilter = {
  startDate?: Date;
  endDate?: Date;
  pageSize: number;
  cursor?: {
    nextId: string;
    createdBefore: Date;
  };
  player?: string;
};

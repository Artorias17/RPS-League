import dayjs from "dayjs";

// Worked out on each render: a value saved at startup goes stale on a long-running server
export const startOfToday = () => dayjs.tz().startOf("day").valueOf();
export const endOfToday = () => dayjs.tz().endOf("day").valueOf();

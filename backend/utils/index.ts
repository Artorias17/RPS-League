/** A Date as a UTC calendar day string, e.g. "2026-12-05". */
export const toUtcDay = (date: Date) => date.toISOString().slice(0, 10);

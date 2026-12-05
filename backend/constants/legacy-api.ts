export const BASE_URL = process.env.LEGACY_API_BASE_URL?.trim().replace(
  /\/+$/,
  "",
);

if (!BASE_URL) {
  throw new Error("LEGACY_API_BASE_URL must be set.");
}

export const endpoints = {
  history: `${BASE_URL}/history`,
  live: `${BASE_URL}/live`,
};

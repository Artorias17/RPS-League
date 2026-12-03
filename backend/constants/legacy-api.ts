export const BASE_URL = process.env.LEGACY_API_BASE_URL?.trim().replace(
  /\/+$/,
  "",
);

export const endpoints = {
  history: `${BASE_URL}/history`,
  live: `${BASE_URL}/live`,
};

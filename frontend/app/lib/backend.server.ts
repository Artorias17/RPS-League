// Server-only: the ".server" suffix keeps this file out of the browser bundle.

const apiUrl = process.env.API_URL?.trim().replace(/\/+$/, "");
const apiPat = process.env.API_PAT?.trim();

if (!apiUrl || !apiPat) {
  throw new Error("API_URL and API_PAT must be set for the frontend server");
}

export const backend = { url: apiUrl, pat: apiPat };

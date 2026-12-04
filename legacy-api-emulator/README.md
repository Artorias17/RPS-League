# Legacy API emulator

Stands in for the legacy RPS API (`/history` and `/live`) that the backend
consumes. Every clock hour has 300 games, about one every 12 seconds with
random gaps (roughly 2 to 22 seconds). Each hour's games are generated from
`SEED` and the hour (using `pure-rand`), so the same hour always gives the same
games, IDs included, even after a restart. `/history` and `/live` always agree
and nothing is stored.

## Endpoints

| Endpoint | Auth | Response |
| --- | --- | --- |
| `GET /history` | Bearer `LEGACY_API_PAT` | `{ data: GameResult[], cursor: string \| null }`. Each page is one clock hour, newest game first. The first page is the hour starting 2 hours ago. `cursor` is a relative path to the previous hour, or `null` once `HISTORY_DAYS` is reached. |
| `GET /live` | Bearer `LEGACY_API_PAT` | Server-Sent Events: one `GameResult` JSON per message, sent at the game's own time. |
| `GET /health` | none | `{ status: "ok" }` |

## Messy data

Like the real API, some games are malformed, for the backend to clean up or
discard:

- **Invalid moves:** each player has a 1 in 10 chance of an unknown move, such
  as `FIRE` or `MANA`.
- **Odd timestamps:** 1 game in 10 has `time` in seconds or as an ISO date
  string instead of milliseconds.
- **Same player on both sides:** both players are picked independently, so
  occasionally a player plays themselves.
- **Varying ID lengths:** game IDs are 18 to 24 characters long.

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `LEGACY_API_PAT` | empty | Bearer token clients must send. Leave empty to accept any request. |
| `PORT` | `4000` | Port to listen on. |
| `HISTORY_DAYS` | `7` | How many days back `/history` goes before returning `cursor: null`. |
| `SEED` | `42` | Any number. Change it to generate a different, but still repeatable, set of games. |
| `GAMES_PER_HOUR` | `300` | Games per hour. Use a number that divides 3,600,000 evenly. |

## Running locally

```sh
cp .env.example .env
npm install
npm run dev
```

Then set `LEGACY_API_BASE_URL=http://localhost:4000` in `backend/.env`, and make
`LEGACY_API_PAT` match in both files.

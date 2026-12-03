import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("results", "routes/results.tsx"),
  route("player", "routes/player.tsx"),
  route("leaderboard", "routes/leaderboard.tsx"),
  route("api/*", "routes/apiProxy.ts"),
] satisfies RouteConfig;

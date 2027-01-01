export type Navigation = {
  to: string;
  label: string;
};

export const navigations: Navigation[] = [
  { to: "/", label: "Latest" },
  { to: "/results", label: "By date" },
  { to: "/player", label: "Player" },
  { to: "/leaderboard", label: "Leaderboard" },
];

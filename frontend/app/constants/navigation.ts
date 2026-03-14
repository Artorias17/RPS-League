export type Navigation = {
  to: string;
  label: string;
  icon: string;
};

export const navigations: Navigation[] = [
  { to: "/", label: "Latest", icon: "⚡" },
  { to: "/results", label: "By Date", icon: "📅" },
  { to: "/player", label: "Player", icon: "👤" },
  { to: "/leaderboard", label: "Leaderboard", icon: "📊" },
];

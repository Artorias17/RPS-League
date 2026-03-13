export type TabItem = {
  id: string;
  to: string;
  label: string;
  icon: string;
};

export const TABS: TabItem[] = [
  { id: "latest", to: "/", label: "Latest", icon: "⚡" },
  { id: "by-date", to: "/results", label: "By Date", icon: "📅" },
  { id: "player", to: "/player", label: "Player", icon: "👤" },
  { id: "today", to: "/leaderboard", label: "Today's Board", icon: "🏆" },
  {
    id: "history",
    to: "/leaderboard/history",
    label: "Historical",
    icon: "📊",
  },
];

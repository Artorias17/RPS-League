import { Box, Typography } from "@mui/material";
import Legend from "~/components/legend";
import { calculateWinRate } from "~/lib/calculateWinRate";
import { colors } from "~/constants/theme";
import type { PlayerStats } from "~/store/types";

/** Win rate, then wins, draws and losses as one bar. */
export default function PlayerRecord({ stats }: { stats: PlayerStats }) {
  const parts = [
    { label: "wins", value: stats.wins, color: colors.gold },
    { label: "draws", value: stats.draws, color: colors.lilac },
    { label: "losses", value: stats.losses, color: colors.ink },
  ];

  return (
    <Box
      component="section"
      className="flex min-w-0 grow basis-80 flex-col justify-between gap-6 rounded-3xl bg-violet p-7 text-white"
    >
      <Typography variant="h2" className="text-4xl lg:text-6xl">
        Wins {calculateWinRate(stats.wins, stats.matches)}% of matches
      </Typography>
      <Box>
        <Box className="flex h-9 overflow-hidden rounded-xl">
          {parts.map((x) => (
            <Box
              key={x.label}
              className="[transition:flex-grow_.7s_cubic-bezier(.3,1.6,.5,1)]"
              style={{ flex: `${x.value} 1 0`, background: x.color }}
            />
          ))}
        </Box>
        <Legend
          items={parts.map((x) => ({
            label: `${x.value} ${x.label}`,
            color: x.color,
          }))}
          className="mt-3.5 gap-x-5 gap-y-2 text-lg"
        />
        <Typography className="mt-2">
          {stats.matches} matches · Ranked #{stats.rank} all-time
        </Typography>
      </Box>
    </Box>
  );
}

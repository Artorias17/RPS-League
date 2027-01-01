import { Box, Stack, Typography } from "@mui/material";
import Legend from "~/components/legend";
import { calculateWinRate } from "~/constants/calculateWinRate";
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
    <Stack
      component="section"
      sx={{
        justifyContent: "space-between",
        gap: "24px",
        flex: "1 1 320px",
        minWidth: 0,
        p: "28px",
        borderRadius: "28px",
        background: colors.violet,
        color: colors.white,
      }}
    >
      <Typography variant="h2" sx={{ fontSize: "clamp(38px, 5vw, 58px)" }}>
        Wins {calculateWinRate(stats.wins, stats.matches)}% of matches
      </Typography>
      <Box>
        <Box
          sx={{
            display: "flex",
            height: 36,
            borderRadius: "12px",
            overflow: "hidden",
          }}
        >
          {parts.map((x) => (
            <Box
              key={x.label}
              sx={{
                flex: `${x.value} 1 0`,
                background: x.color,
                transition: "flex-grow .7s cubic-bezier(.3,1.6,.5,1)",
              }}
            />
          ))}
        </Box>
        <Legend
          items={parts.map((x) => ({
            label: `${x.value} ${x.label}`,
            color: x.color,
          }))}
          sx={{ gap: "8px 22px", mt: "14px", fontSize: 18 }}
        />
        <Typography sx={{ mt: "8px" }}>
          {stats.matches} matches · Ranked #{stats.rank} all-time
        </Typography>
      </Box>
    </Stack>
  );
}

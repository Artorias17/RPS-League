import {
  Box,
  Card,
  CardContent,
  Stack,
  Typography,
  type CardProps,
} from "@mui/material";
import { StatBox } from "./statBox";
import CircularStat from "./circularStat";

interface LeaderboardCardProps extends CardProps {
  rank: number; // 1-based rank
  player: string;
  wins: number;
  losses: number;
  draws: number;
  matches: number;
}

const MEDALS = ["🥇", "🥈", "🥉"];

function calculateWinRate(wins: number, matches: number): number {
  if (matches === 0) return 0;
  return Math.round((wins / matches) * 100);
}

export function LeaderboardCard({
  rank,
  player,
  wins,
  losses,
  draws,
  matches,
  ...props
}: LeaderboardCardProps) {
  const winRate = calculateWinRate(wins, matches);
  const isTopThree = rank <= 3;
  const medal = MEDALS[rank - 1];

  return (
    <Card
      variant="outlined"
      {...props}
      sx={{
        background: isTopThree ? "background.paper" : "rgba(12, 14, 21, 0.6)",
        border: `1px solid ${
          isTopThree
            ? rank === 1
              ? "#f5c84255"
              : rank === 2
                ? "#aaa5"
                : "#c8763355"
            : "#1a1e2a"
        }`,
        ...props.sx,
      }}>
      <CardContent>
        <Stack direction="row" alignItems="center" gap={2}>
          {/* Rank Medal */}
          <Typography
            sx={{
              fontSize: isTopThree ? 18 : 13,
              minWidth: 28,
              textAlign: "center",
              filter: isTopThree ? "none" : "grayscale(0.5)",
            }}>
            {isTopThree ? medal : `#${rank}`}
          </Typography>

          {/* Player Name */}
          <Typography
            sx={{
              flex: 1,
              fontWeight: isTopThree ? 800 : 500,
              fontSize: 14,
              color: isTopThree ? "common.white" : "text.secondary",
            }}>
            {player}
          </Typography>

          {/* Stats Grid */}
          <Stack direction="row" gap={4} alignItems="center">
            {/* Wins */}
            <StatBox stat={wins} statName="wins" />

            {/* Losses */}
            <StatBox stat={losses} statFontColor="error.main" statName="loss" />

            {/* Draws */}
            <StatBox
              stat={wins}
              statFontColor="text.secondary"
              statName="wins"
            />

            {/* Win Rate Circle */}
            <CircularStat variant="determinate" value={25} />
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

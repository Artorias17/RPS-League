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
import { calculateWinRate } from "../constants/calculateWinRate";

interface LeaderboardCardProps extends CardProps {
  rank: number; // 1-based rank
  player: string;
  wins: number;
  losses: number;
  draws: number;
  matches: number;
}

const MEDALS = ["🥇", "🥈", "🥉"];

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
        backgroundColor: isTopThree ? "background.paper" : "cardBg",
        border: isTopThree
          ? rank === 1
            ? "2px solid warning.main"
            : rank === 2
              ? "2px solid text.secondary"
              : "2px solid secondary.main"
          : "1px solid divider",
        borderRadius: 2,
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
              color: isTopThree ? "warning.main" : "text.secondary",
              fontWeight: 800,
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
            <StatBox stat={wins} statName="wins" />
            <StatBox
              stat={losses}
              statFontColor="error.main"
              statName="losses"
            />
            <StatBox
              stat={draws}
              statFontColor="text.secondary"
              statName="draws"
            />
            <CircularStat variant="determinate" value={winRate} />
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

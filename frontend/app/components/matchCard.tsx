import { Box, Card, CardContent, Chip, Stack, Typography } from "@mui/material";

import type { Move } from "~/constants/moves";
import { MatchPlayer, MatchPlayerLive } from "./matchPlayer";
import { WinnerBadge } from "./badge";
import LiveIcon from "~/icons/live";
import { Result } from "~/constants/result";
import type { Dayjs } from "dayjs";
import { dateFormat, timeFormat } from "~/constants/dayjsFormats";

interface MatchCardProps {
  dateTime: Dayjs;
  playerA: string;
  playerB: string;
  moveA: Move;
  moveB: Move;
  winner: Result;
}

export function MatchCard({
  dateTime,
  playerA,
  playerB,
  moveA,
  moveB,
  winner,
}: MatchCardProps) {
  const date = dateTime.format(dateFormat);
  const time = dateTime.format(timeFormat);
  const isDraw = winner === Result.Draw;
  return (
    <Card variant="outlined" sx={{ backgroundColor: "background.paper" }}>
      <CardContent sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <Stack>
          <Typography
            sx={{ fontSize: 11, color: "text.secondary", minWidth: 44 }}>
            {time}
          </Typography>
          <Typography
            sx={{ fontSize: 11, color: "text.secondary", minWidth: 44 }}>
            {date}
          </Typography>
        </Stack>
        <Stack flex={1} direction="row" justifyContent="space-between">
          <MatchPlayer
            sx={{
              flex: 1,
            }}
            player={playerA}
            isPlayer1={true}
            throw={moveA}
            isWinner={winner === Result.PlayerA}
          />
          <Chip
            label={isDraw ? "DRAW" : "VS"}
            size="medium"
            sx={{
              backgroundColor: isDraw ? "divider" : "secondary.dark",
              color: isDraw ? "text.secondary" : "primary.main",
              fontWeight: 800,
              letterSpacing: "0.08em",
              whiteSpace: "nowrap",
              minWidth: 50,
              marginX: "auto",
            }}
          />
          <MatchPlayer
            sx={{
              flex: 1,
            }}
            player={playerB}
            isPlayer1={false}
            throw={moveB}
            isWinner={winner === Result.PlayerB}
          />
        </Stack>
      </CardContent>
    </Card>
  );
}

export function MatchCardLive({
  dateTime,
  playerA,
  playerB,
  moveA,
  moveB,
  winner,
}: MatchCardProps) {
  const date = dateTime.format(dateFormat);
  const time = dateTime.format(timeFormat);
  const isDraw = winner === Result.Draw;
  return (
    <Card variant="outlined">
      <CardContent
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 2,
          py: 3,
        }}>
        {/* Main match area with players and move icons */}
        <Stack direction="row" alignItems={"center"} sx={{ width: "100%" }}>
          <Box width={50} height={50} position="relative">
            <LiveIcon
              sx={{
                width: "100%",
                height: "100%",
                position: "absolute",
                top: -20,
              }}
            />
          </Box>
          <Typography
            sx={{ fontSize: 11, color: "text.secondary", mx: "auto" }}>
            {date} · {time}
          </Typography>
          <Box width={50} />
        </Stack>
        <Stack
          direction="row"
          alignItems="center"
          spacing={2}
          justifyContent="center">
          {/* Player 1 side */}
          <MatchPlayerLive
            player={playerA}
            isPlayer1={true}
            throw={moveA}
            isWinner={winner === Result.PlayerA}
          />

          {/* VS/DRAW Badge */}
          <Stack
            direction="row"
            justifyContent="center"
            alignItems="center"
            flex={1}>
            <Chip
              label={isDraw ? "DRAW" : "VS"}
              size="medium"
              sx={{
                backgroundColor: isDraw ? "#2a2a2a" : "#0d1a12",
                color: isDraw ? "#888" : "#39e07b",
                fontWeight: 800,
                letterSpacing: "0.08em",
                whiteSpace: "nowrap",
                minWidth: 50,
              }}
            />
          </Stack>

          {/* Player 2 side */}
          <MatchPlayerLive
            player={playerB}
            isPlayer1={false}
            throw={moveB}
            isWinner={winner === Result.PlayerB}
          />
        </Stack>
        <Stack justifyContent="center" alignItems="center">
          <WinnerBadge winnerName={playerB}></WinnerBadge>
        </Stack>
      </CardContent>
    </Card>
  );
}

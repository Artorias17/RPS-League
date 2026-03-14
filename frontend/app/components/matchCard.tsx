import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Stack,
  Typography,
} from "@mui/material";

import type { Move } from "~/constants/moves";
import { MatchPlayer, MatchPlayerLive } from "./matchPlayer";
import { WinnerBadge } from "./badge";
import LiveIcon from "~/icons/live";

interface MatchCardProps {
  time: string;
  player1: string;
  player2: string;
  throw1: Move;
  throw2: Move;
  winner: string | null;
  isDraw: boolean;
  highlightPlayer?: string;
}

export function MatchCard({
  time,
  player1,
  player2,
  throw1,
  throw2,
  winner,
  isDraw,
}: MatchCardProps) {
  const p1Win = winner === player1;
  const p2Win = winner === player2;

  return (
    <Card
      variant="outlined"
      sx={{
        borderLeft: isDraw
          ? "3px solid #555"
          : `3px solid ${p1Win ? "#39e07b" : "#e05b8a"}`,
        transition: "border-color 0.2s",
        backgroundColor: "background.paper",
      }}>
      <CardContent sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        {/* Time */}
        <Stack>
          <Typography
            sx={{ fontSize: 11, color: "text.secondary", minWidth: 44 }}>
            {time}
          </Typography>
          <Typography
            sx={{ fontSize: 11, color: "text.secondary", minWidth: 44 }}>
            {"2026.05.14"}
          </Typography>
        </Stack>

        {/* Player 1 */}
        <MatchPlayer
          player={player1}
          isPlayer1={true}
          throw={throw1}
          isWinner={p1Win}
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

        {/* Player 2 */}
        <MatchPlayer
          player={player2}
          isPlayer1={false}
          throw={throw2}
          isWinner={p2Win}
        />
      </CardContent>
    </Card>
  );
}

export function MatchCardLive({
  time,
  player1,
  player2,
  throw1,
  throw2,
  winner,
  isDraw,
}: MatchCardProps) {
  const p1Win = winner === player1;
  const p2Win = winner === player2;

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
              }}></LiveIcon>
          </Box>
          <Typography
            sx={{ fontSize: 11, color: "text.secondary", mx: "auto" }}>
            {time} · 2026.05.14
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
            player={player1}
            isPlayer1={true}
            throw={throw1}
            isWinner={false}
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
            player={player2}
            isPlayer1={false}
            throw={throw2}
            isWinner={true}
          />
        </Stack>
        <Stack justifyContent="center" alignItems="center">
          <WinnerBadge winnerName={player2}></WinnerBadge>
        </Stack>
      </CardContent>
    </Card>
  );
}

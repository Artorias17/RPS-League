import { Box, Chip, Stack, type StackProps, Typography } from "@mui/material";
import { MoveBadge, WinnerBadge } from "./badge";
import type { Move } from "~/constants/moves";

interface MatchPlayerProps extends StackProps {
  player: string;
  isPlayer1: boolean;
  throw: Move;
  isWinner: boolean;
}

export default function MatchPlayer({
  player,
  isPlayer1,
  throw: t,
  isWinner,
  ...props
}: MatchPlayerProps) {
  return (
    <>
      <Stack
        direction={isPlayer1 ? "row" : "row-reverse"}
        alignItems="center"
        justifyContent="flex-end"
        gap={3}
        flex={1}
        {...props}>
        <Box
          display="flex"
          minWidth={100}
          alignItems="center"
          justifyContent="center">
          {isWinner && <WinnerBadge />}
        </Box>
        <Typography
          sx={{
            fontWeight: isWinner ? 800 : 500,
            fontSize: 13,
            color: isWinner ? "common.white" : "text.secondary",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}>
          {player}
        </Typography>
        <MoveBadge throw={t} />
      </Stack>
    </>
  );
}

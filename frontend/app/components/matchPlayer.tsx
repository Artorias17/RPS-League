import { Box, Chip, Stack, type StackProps, Typography } from "@mui/material";
import { MoveBadge, WinnerBadge } from "./badge";
import type { Move } from "~/constants/moves";
import { PlayerAIcon } from "~/icons/playerA";
import PlayerBIcon from "~/icons/playerB";

interface MatchPlayerProps extends StackProps {
  player: string;
  isPlayer1: boolean;
  throw: Move;
  isWinner: boolean;
}

export function MatchPlayer({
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
        justifyContent="flex-start"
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
            textAlign: isPlayer1 ? "start" : "end",
            fontWeight: isWinner ? 800 : 500,
            fontSize: 13,
            color: isWinner ? "primary.main" : "text.secondary",
            whiteSpace: "break-spaces",
          }}>
          {player}
        </Typography>
        <MoveBadge throw={t} />
      </Stack>
    </>
  );
}

export function MatchPlayerLive({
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
        <Stack justifyContent="center" alignItems="center" gap={2}>
          <Stack sx={{ width: 100, height: 100 }}>
            {isPlayer1 ? (
              <PlayerAIcon sx={{ width: "100%", height: "100%" }} />
            ) : (
              <PlayerBIcon sx={{ width: "100%", height: "100%" }} />
            )}
          </Stack>
          <Typography
            sx={{
              fontWeight: isWinner ? 800 : 500,
              fontSize: 20,
              color: isWinner ? "common.white" : "text.secondary",
              whiteSpace: "nowrap",
            }}>
            {player}
          </Typography>
          <></>
        </Stack>

        <MoveBadge throw={t} />
      </Stack>
    </>
  );
}

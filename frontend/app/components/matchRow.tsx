import { Box, Stack, Typography } from "@mui/material";
import dayjs from "dayjs";
import { moveLabel, type Move } from "~/constants/moves";
import { Result } from "~/constants/result";
import { dateFormat, timeFormat } from "~/constants/dayjsFormats";
import { moveColors } from "~/constants/theme";
import type { GameResult } from "~/store/types";
import PixelMoveAsset from "./pixelMoveAsset";

function Side({
  name,
  move,
  result,
  winner,
  delay,
  right = false,
}: {
  name: string;
  move: Move;
  result: Result;
  winner: Result;
  delay: string;
  right?: boolean;
}) {
  const draw = result === Result.Draw;
  const won = result === winner;
  const background = moveColors[move][draw || won ? "full" : "pale"];

  return (
    <Box
      sx={{
        position: "relative",
        flex: `${won ? 1.6 : 1} 1 0`,
        minWidth: 0,
        display: "flex",
        flexDirection: right ? "row-reverse" : "row",
        alignItems: "center",
        gap: "clamp(6px, 1.2vw, 12px)",
        padding: "10px clamp(10px, 1.6vw, 16px)",
        textAlign: right ? "right" : "left",
        background,
        animation: `shove .8s cubic-bezier(.3,1.7,.5,1) ${delay} backwards`,
      }}
    >
      {/* The slanted seam between the two sides */}
      {right && (
        <Box
          sx={{
            position: "absolute",
            left: -10,
            top: 0,
            bottom: 0,
            width: 22,
            background,
            transform: "skewX(-12deg)",
          }}
        />
      )}
      <PixelMoveAsset
        move={move}
        mood={draw ? "idle" : won ? "win" : "lose"}
        sx={{
          position: "relative",
          flex: "none",
          width: 32,
          "@media (min-width: 711px)": { width: 64 },
        }}
      />
      <Box sx={{ position: "relative", minWidth: 0, overflowWrap: "anywhere" }}>
        <Typography
          sx={{
            fontSize: "clamp(15px, 2.4vw, 19px)",
            fontWeight: 800,
            lineHeight: 1.15,
          }}
        >
          {name}
        </Typography>
        <Typography sx={{ mt: "3px", fontSize: 14, lineHeight: 1.25 }}>
          {moveLabel(move)}
          {draw ? ", draw" : won ? " wins" : " loses"}
        </Typography>
      </Box>
    </Box>
  );
}

/** One match: its time, then both players with the winner's side wider. */
export default function MatchRow({
  match,
  showDate = false,
  delay = "0s",
}: {
  match: GameResult;
  showDate?: boolean;
  delay?: string;
}) {
  const time = dayjs.tz(match.time);

  return (
    <Stack
      direction="row"
      sx={{
        alignItems: "center",
        flexWrap: "wrap",
        gap: "4px 16px",
      }}
    >
      <Box
        sx={{
          flex: "0 0 72px",
          fontSize: 15,
          fontWeight: 700,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {time.format(timeFormat)}
        {showDate && (
          <Box sx={{ fontSize: 12, fontWeight: 500, whiteSpace: "nowrap" }}>
            {time.format(dateFormat)}
          </Box>
        )}
      </Box>
      <Box
        sx={{
          flex: "1 1 300px",
          minWidth: 0,
          display: "flex",
          minHeight: 88,
          borderRadius: "24px",
          overflow: "hidden",
        }}
      >
        <Side
          name={match.playerAName}
          move={match.playerAMove}
          result={match.result}
          winner={Result.PlayerA}
          delay={delay}
        />
        <Side
          name={match.playerBName}
          move={match.playerBMove}
          result={match.result}
          winner={Result.PlayerB}
          delay={delay}
          right
        />
      </Box>
    </Stack>
  );
}

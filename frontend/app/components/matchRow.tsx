import { Box, Typography } from "@mui/material";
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
      className={`relative flex min-w-0 items-center gap-1.5 px-2.5 md:gap-3 md:px-4 py-2.5 ${won ? "flex-8" : "flex-5"} ${right ? "flex-row-reverse text-right" : "text-left"}`}
      style={{
        background,
        animation: `shove .8s cubic-bezier(.3,1.7,.5,1) ${delay} backwards`,
      }}
    >
      {/* The slanted seam between the two sides */}
      {right && (
        <Box
          className="absolute inset-y-0 -left-2.5 w-6 -skew-x-12"
          style={{ background }}
        />
      )}
      <PixelMoveAsset
        move={move}
        mood={draw ? "idle" : won ? "win" : "lose"}
        className="relative w-8 flex-none md:w-16"
      />
      <Box className="relative min-w-0 wrap-anywhere">
        <Typography className="text-base leading-tight md:text-lg font-extrabold">
          {name}
        </Typography>
        <Typography className="mt-1 text-sm leading-tight">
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
    <Box className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <Box className="w-18 flex-none text-base font-bold tabular-nums">
        {time.format(timeFormat)}
        {showDate && (
          <Box className="text-xs font-medium whitespace-nowrap">
            {time.format(dateFormat)}
          </Box>
        )}
      </Box>
      <Box className="flex min-h-22 min-w-0 grow basis-75 overflow-hidden rounded-3xl">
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
    </Box>
  );
}

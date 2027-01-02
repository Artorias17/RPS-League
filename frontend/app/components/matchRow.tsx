import { useReducedMotion } from "motion/react";
import MotionBox from "~/components/motionBox";
import { Box, Typography } from "@mui/material";
import dayjs from "dayjs";
import { moveLabel, type Move } from "~/constants/moves";
import { Result } from "~/constants/result";
import { dateFormat, timeFormat } from "~/constants/dayjsFormats";
import { moveColors } from "~/constants/colors";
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
  delay: number;
  right?: boolean;
}) {
  const draw = result === Result.Draw;
  const reducedMotion = useReducedMotion();
  const won = result === winner;
  const background = moveColors[move][draw || won ? "full" : "pale"];

  return (
    <MotionBox
      className={`relative flex min-w-0 items-center gap-1.5 px-2.5 py-2.5 md:gap-3 md:px-4 ${won ? "flex-8" : "flex-5"} ${right ? "flex-row-reverse text-right" : "text-left"}`}
      style={{ background }}
      initial={{ flexGrow: 1.3 }}
      animate={{ flexGrow: won ? 8 : 5 }}
      transition={
        reducedMotion
          ? { duration: 0 }
          : { duration: 0.8, delay, ease: [0.3, 1.7, 0.5, 1] }
      }>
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
        <Typography className="text-base leading-tight font-extrabold md:text-lg">
          {name}
        </Typography>
        <Typography className="mt-1 text-sm leading-tight">
          {moveLabel(move)}
          {draw ? ", draw" : won ? " wins" : " loses"}
        </Typography>
      </Box>
    </MotionBox>
  );
}

export default function MatchRow({
  match,
  showDate = false,
  delay = 0,
}: {
  match: GameResult;
  showDate?: boolean;
  delay?: number;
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

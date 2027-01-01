import { Typography } from "@mui/material";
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
    <div
      className={`relative flex min-w-0 items-center gap-[clamp(6px,1.2vw,12px)] px-[clamp(10px,1.6vw,16px)] py-2.5 ${won ? "flex-[1.6_1_0]" : "flex-[1_1_0]"} ${right ? "flex-row-reverse text-right" : "text-left"}`}
      style={{
        background,
        animation: `shove .8s cubic-bezier(.3,1.7,.5,1) ${delay} backwards`,
      }}
    >
      {/* The slanted seam between the two sides */}
      {right && (
        <div
          className="absolute inset-y-0 -left-2.5 w-[22px] [transform:skewX(-12deg)]"
          style={{ background }}
        />
      )}
      <PixelMoveAsset
        move={move}
        mood={draw ? "idle" : won ? "win" : "lose"}
        className="relative w-8 flex-none min-[711px]:w-16"
      />
      <div className="relative min-w-0 wrap-anywhere">
        <Typography className="text-[length:clamp(15px,2.4vw,19px)] leading-[1.15] font-extrabold">
          {name}
        </Typography>
        <Typography className="mt-[3px] text-[14px] leading-tight">
          {moveLabel(move)}
          {draw ? ", draw" : won ? " wins" : " loses"}
        </Typography>
      </div>
    </div>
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
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <div className="flex-[0_0_72px] text-[15px] font-bold tabular-nums">
        {time.format(timeFormat)}
        {showDate && (
          <div className="text-[12px] font-medium whitespace-nowrap">
            {time.format(dateFormat)}
          </div>
        )}
      </div>
      <div className="flex min-h-[88px] min-w-0 flex-[1_1_300px] overflow-hidden rounded-3xl">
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
      </div>
    </div>
  );
}

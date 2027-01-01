import { Typography } from "@mui/material";
import { moves } from "~/constants/moves";
import PixelMoveAsset from "./pixelMoveAsset";

/** Shown on Latest until the first match arrives. */
export default function Waiting({ lost }: { lost: boolean }) {
  return (
    <div className="bg-violet text-white">
      <div className="flex min-h-[590px] flex-col items-center justify-center gap-11 px-[clamp(16px,4vw,40px)] py-12 text-center">
        <div className="grid w-[min(100%,640px)] grid-cols-3 gap-[clamp(12px,4vw,48px)]">
          {moves.map((move, i) => (
            <PixelMoveAsset
              key={move}
              move={move}
              style={{ animation: `bob 1.1s ease-in-out ${i * 0.2}s infinite` }}
            />
          ))}
        </div>
        <div role="status">
          <Typography variant="h1">Warming up</Typography>
          <Typography className="mt-3.5 text-[19px]">
            {lost
              ? "Can't reach the live feed. Trying again…"
              : "New matches play here as soon as they finish."}
          </Typography>
        </div>
      </div>
    </div>
  );
}

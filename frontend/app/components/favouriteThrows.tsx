import { Typography } from "@mui/material";
import PixelMoveAsset from "~/components/pixelMoveAsset";
import { moveLabel, moves } from "~/constants/moves";
import { moveColors } from "~/constants/theme";
import { throwCount } from "~/constants/throwCount";
import type { PlayerStats } from "~/store/types";

/** How often each move was thrown, as three columns. */
export default function FavouriteThrows({ stats }: { stats: PlayerStats }) {
  const most = Math.max(1, ...moves.map((x) => throwCount(stats, x)));

  return (
    <section className="min-w-0 flex-[1_1_300px] overflow-hidden rounded-[28px] bg-white px-7 pt-7">
      <Typography variant="h2" className="text-[28px]">
        Favourite throws
      </Typography>
      <div className="grid grid-cols-3 gap-3">
        {moves.map((move) => (
          <div
            key={move}
            className="flex h-[250px] min-w-0 flex-col items-center justify-end"
          >
            <PixelMoveAsset move={move} className="w-16" />
            <div
              aria-label={`${moveLabel(move)}: ${throwCount(stats, move)}`}
              role="img"
              className="mt-1 w-full rounded-t-2xl pt-2.5 text-center text-[24px] leading-none font-extrabold [transition:height_.7s_cubic-bezier(.3,1.6,.5,1)]"
              style={{
                height: 44 + (throwCount(stats, move) / most) * 100,
                background: moveColors[move].full,
              }}
            >
              {throwCount(stats, move)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

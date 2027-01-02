import { Box, Typography } from "@mui/material";
import PixelMoveAsset from "~/components/pixelMoveAsset";
import { moveLabel, moves } from "~/constants/moves";
import { moveColors } from "~/constants/theme";
import { throwCount } from "~/lib/throwCount";
import type { PlayerStats } from "~/store/types";

/** How often each move was thrown, as three columns. */
export default function FavouriteThrows({ stats }: { stats: PlayerStats }) {
  const most = Math.max(1, ...moves.map((x) => throwCount(stats, x)));

  return (
    <Box
      component="section"
      className="min-w-0 grow basis-75 overflow-hidden rounded-3xl bg-white px-7 pt-7"
    >
      <Typography variant="h2" className="text-3xl">
        Favourite throws
      </Typography>
      <Box className="grid grid-cols-3 gap-3">
        {moves.map((move) => (
          <Box
            key={move}
            className="flex h-64 min-w-0 flex-col items-center justify-end"
          >
            <PixelMoveAsset move={move} className="w-16" />
            <Box
              aria-label={`${moveLabel(move)}: ${throwCount(stats, move)}`}
              role="img"
              className="mt-1 w-full rounded-t-2xl pt-2.5 text-center text-2xl leading-none font-extrabold transition-[height] duration-700 ease-bounce"
              style={{
                height: 44 + (throwCount(stats, move) / most) * 100,
                background: moveColors[move].full,
              }}
            >
              {throwCount(stats, move)}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

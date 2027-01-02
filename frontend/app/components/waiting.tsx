import { Box, Typography } from "@mui/material";
import { moves } from "~/constants/moves";
import PixelMoveAsset from "./pixelMoveAsset";

/** Shown on Latest until the first match arrives. */
export default function Waiting({ lost }: { lost: boolean }) {
  return (
    <Box className="bg-violet text-white">
      <Box className="flex min-h-150 flex-col items-center justify-center gap-11 px-4 py-12 text-center sm:px-8 lg:px-10">
        <Box className="grid w-full max-w-2xl grid-cols-3 gap-3 sm:gap-8 lg:gap-12">
          {moves.map((move, i) => (
            <PixelMoveAsset
              key={move}
              move={move}
              style={{ animation: `bob 1.1s ease-in-out ${i * 0.2}s infinite` }}
            />
          ))}
        </Box>
        <Box role="status">
          <Typography variant="h1">Warming up</Typography>
          <Typography className="mt-3.5 text-lg">
            {lost
              ? "Can't reach the live feed. Trying again…"
              : "New matches play here as soon as they finish."}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

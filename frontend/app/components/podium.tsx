import { Box, Typography } from "@mui/material";
import PixelMoveAsset from "~/components/pixelMoveAsset";
import { calculateWinRate } from "~/lib/calculateWinRate";
import { PODIUM } from "~/constants/podium";
import type { Player } from "~/store/types";

/** The top three, standing on their steps. */
export default function Podium({ players }: { players: Player[] }) {
  return (
    <Box className="-mb-11 grid max-w-xl min-w-0 grow basis-70 grid-cols-3 items-end gap-2.5 self-stretch">
      {PODIUM.map(({ place, move, mood, height, delay }) => {
        const player = players[place];
        // An empty step keeps the others in position
        if (!player) return <Box key={place} />;
        return (
          <Box
            key={`${place}-${player.name}`}
            className="flex min-w-0 flex-col items-center"
            style={{
              animation: `rise .7s cubic-bezier(.3,1.5,.5,1) ${delay}s backwards`,
            }}
          >
            <PixelMoveAsset
              move={move}
              mood={mood}
              className="w-3/5 origin-bottom"
              style={{ animation: `hop ${3.4 + delay}s ease-in-out infinite` }}
            />
            <Box
              className="-mt-1 w-full rounded-t-2xl bg-violet px-2 py-3.5 text-center text-white wrap-anywhere"
              style={{ minHeight: height }}
            >
              <Typography
                variant="h2"
                component="p"
                className="text-4xl lg:text-6xl leading-none"
              >
                {player.rank}
              </Typography>
              <Typography className="mt-1.5 text-sm leading-tight md:text-xl font-extrabold">
                {player.name}
              </Typography>
              <Typography className="mt-1 text-base leading-snug">
                {player.wins} wins,{" "}
                {calculateWinRate(player.wins, player.matches)}%
              </Typography>
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

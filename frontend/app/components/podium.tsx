import MotionBox from "~/components/motionBox";
import { hop } from "~/constants/animations";
import { Box, Typography } from "@mui/material";
import PixelMoveAsset from "~/components/pixelMoveAsset";
import { calculateWinRate } from "~/lib/calculateWinRate";
import { PODIUM } from "~/constants/podium";
import type { Player } from "~/store/types";

export default function Podium({ players }: { players: Player[] }) {
  return (
    <Box className="-mb-11 grid max-w-xl min-w-0 grow basis-70 grid-cols-3 items-end gap-2.5 self-stretch">
      {PODIUM.map(({ place, move, mood, height, delay }) => {
        const player = players[place];
        // An empty step keeps the others in position
        if (!player) return <Box key={place} />;
        return (
          <MotionBox
            key={`${place}-${player.name}`}
            className="flex min-w-0 flex-col items-center"
            initial={{ y: "90%" }}
            animate={{ y: 0 }}
            transition={{ duration: 0.7, delay, ease: [0.3, 1.5, 0.5, 1] }}>
            <PixelMoveAsset
              move={move}
              mood={mood}
              className="w-3/5 origin-bottom"
              animation={hop(3.4 + delay)}
            />
            <Box
              className="-mt-1 w-full rounded-t-2xl bg-violet px-2 py-3.5 text-center wrap-anywhere text-white"
              style={{ minHeight: height }}>
              <Typography
                variant="h2"
                component="p"
                className="text-4xl leading-none lg:text-6xl">
                {player.rank}
              </Typography>
              <Typography className="mt-1.5 text-sm leading-tight font-extrabold md:text-xl">
                {player.name}
              </Typography>
              <Typography className="mt-1 text-base leading-snug">
                {player.wins} wins,{" "}
                {calculateWinRate(player.wins, player.matches)}%
              </Typography>
            </Box>
          </MotionBox>
        );
      })}
    </Box>
  );
}

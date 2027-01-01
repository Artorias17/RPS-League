import { Typography } from "@mui/material";
import PixelMoveAsset from "~/components/pixelMoveAsset";
import { calculateWinRate } from "~/constants/calculateWinRate";
import { PODIUM } from "~/constants/podium";
import type { Player } from "~/store/types";

/** The top three, standing on their steps. */
export default function Podium({ players }: { players: Player[] }) {
  return (
    <div className="-mb-11 grid max-w-[620px] min-w-0 flex-[1_1_280px] grid-cols-3 items-end gap-2.5 self-stretch">
      {PODIUM.map(({ place, move, mood, height, delay }) => {
        const player = players[place];
        // An empty step keeps the others in position
        if (!player) return <div key={place} />;
        return (
          <div
            key={`${place}-${player.name}`}
            className="flex min-w-0 flex-col items-center"
            style={{
              animation: `rise .7s cubic-bezier(.3,1.5,.5,1) ${delay}s backwards`,
            }}
          >
            <PixelMoveAsset
              move={move}
              mood={mood}
              className="w-[62%] origin-bottom"
              style={{ animation: `hop ${3.4 + delay}s ease-in-out infinite` }}
            />
            <div
              className="-mt-1 w-full rounded-t-[20px] bg-violet px-2 py-3.5 text-center text-white wrap-anywhere"
              style={{ minHeight: height }}
            >
              <Typography
                variant="h2"
                component="p"
                className="text-[length:clamp(34px,5vw,56px)] leading-none"
              >
                {player.rank}
              </Typography>
              <Typography className="mt-1.5 text-[length:clamp(14px,1.9vw,20px)] leading-[1.15] font-extrabold">
                {player.name}
              </Typography>
              <Typography className="mt-1 text-[15px] leading-[1.3]">
                {player.wins} wins,{" "}
                {calculateWinRate(player.wins, player.matches)}%
              </Typography>
            </div>
          </div>
        );
      })}
    </div>
  );
}

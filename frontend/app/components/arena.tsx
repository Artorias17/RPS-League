import MotionBox from "~/components/motionBox";
import { bob, popTransition } from "~/constants/animations";
import { Box, Typography } from "@mui/material";
import { useArena } from "~/arena/useArena";
import LiveBadge from "~/components/liveBadge";
import PixelMoveAsset from "~/components/pixelMoveAsset";
import ResultAnnouncement from "~/components/resultAnnouncement";
import { Move } from "~/constants/moves";
import type { GameResult } from "~/store/types";

/** The live pixel-art fight. The drawing happens in useArena. */
export default function Arena({
  results,
  live,
  onResult,
}: {
  /** Newest first, never empty */
  results: GameResult[];
  live: boolean;
  onResult: (match: GameResult) => void;
}) {
  const { arenaRef, announced, waiting } = useArena(results, onResult);

  return (
    <Box
      component="section"
      ref={arenaRef}
      aria-label="Match arena"
      className="relative pixel-art overflow-hidden bg-violet text-white">
      <Box
        data-el="playerBHalf"
        className="absolute inset-0 bg-violet-deep [clip-path:polygon(54%_0%,100%_0%,100%_100%,46%_100%)]"
      />
      {/* PixiJS adds its canvas here: players, items, poof and confetti */}
      <Box data-el="art" aria-hidden className="absolute inset-0" />
      <Box className="relative mx-auto max-w-6xl px-3 py-6 sm:px-8 lg:px-10">
        <Box className="min-h-11">{live && <LiveBadge />}</Box>
        <Box
          component="h1"
          data-el="headline"
          aria-hidden
          className="relative z-5 mt-2 min-h-[1em] text-center font-display text-3xl leading-none font-normal md:text-6xl xl:text-8xl"
        />
        {/* Marks out where the players stand */}
        <Box data-el="stage" className="mx-auto mt-3 art-h-61 max-w-6xl" />
        <Box className="mx-auto mt-3.5 flex max-w-6xl justify-between gap-4 text-center text-lg leading-tight font-extrabold wrap-anywhere md:text-xl xl:text-3xl">
          <Box data-el="namePlayerA" className="min-w-0 art-basis-64" />
          <Box data-el="namePlayerB" className="min-w-0 art-basis-64" />
        </Box>
        {/* Always takes up its space, so nothing jumps when it appears */}
        <MotionBox
          initial={false}
          animate={waiting ? { scale: [0.6, 1], rotate: [-3, 0] } : {}}
          transition={popTransition}
          className={`mt-3.5 flex items-end justify-center gap-3 ${waiting ? "" : "invisible"}`}>
          <PixelMoveAsset move={Move.ROCK} className="w-16" animation={bob()} />
          <Box className="flex flex-col items-center gap-1">
            <PixelMoveAsset
              move={Move.PAPER}
              className="w-16"
              animation={bob(0.1)}
            />
            <Typography className="text-lg text-white">
              Waiting for the next game…
            </Typography>
          </Box>
          <PixelMoveAsset
            move={Move.SCISSORS}
            className="w-16"
            animation={bob(0.2)}
          />
        </MotionBox>
      </Box>
      {/* The fight is hidden from screen readers: read out its result instead */}
      <ResultAnnouncement match={announced} />
    </Box>
  );
}

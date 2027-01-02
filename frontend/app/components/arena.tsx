import { useArenaFight } from "~/arena/useArenaFight";
import LiveBadge from "~/components/liveBadge";
import ResultAnnouncement from "~/components/resultAnnouncement";
import type { GameResult } from "~/store/types";

/** The live pixel-art fight. The drawing happens in useArenaFight. */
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
  const { arenaRef, announced } = useArenaFight(results, onResult);

  return (
    <section
      ref={arenaRef}
      aria-label="Match arena"
      className="relative overflow-hidden bg-violet text-white pixel-art"
    >
      <div
        data-el="rightHalf"
        className="absolute inset-0 bg-violet-deep [clip-path:polygon(54%_0%,100%_0%,100%_100%,46%_100%)]"
      />
      {/* PixiJS adds its canvas here: players, items, poof and confetti */}
      <div data-el="art" aria-hidden className="absolute inset-0" />
      <div className="relative mx-auto max-w-6xl px-3 sm:px-8 lg:px-10 py-6">
        <div className="min-h-11">{live && <LiveBadge />}</div>
        <h1
          data-el="headline"
          aria-hidden
          className="relative z-5 mt-2 min-h-[1em] text-center font-display text-3xl leading-none md:text-6xl xl:text-8xl font-normal"
        />
        {/* Marks out where the players stand */}
        <div data-el="stage" className="mx-auto mt-3 art-h-61 max-w-6xl" />
        <div className="mx-auto mt-3.5 flex max-w-6xl justify-between gap-4 text-center text-lg leading-tight md:text-xl xl:text-3xl font-extrabold wrap-anywhere">
          <div data-el="nameL" className="min-w-0 art-basis-64" />
          <div data-el="nameR" className="min-w-0 art-basis-64" />
        </div>
      </div>
      {/* The fight is hidden from screen readers: read out its result instead */}
      <ResultAnnouncement match={announced} />
    </section>
  );
}

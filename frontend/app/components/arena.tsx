import { useAnimationFrame } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useRouteLoaderData } from "react-router";
import { useStore } from "react-redux";
import {
  drawFight,
  RESULT_AT,
  type FightMatch,
  type FightMove,
} from "~/arena/fight";
import { createMatchQueue } from "~/arena/queue";
import Fighter from "~/components/fighter";
import LiveBadge from "~/components/liveBadge";
import ResultAnnouncement from "~/components/resultAnnouncement";
import { CONFETTI } from "~/constants/arena";
import type { loader } from "~/root";
import { useAppDispatch, type RootState } from "~/store";
import type { GameResult } from "~/store/types";
import { addLook, setLastShownGameId } from "~/store/uiSlice";

/**
 * The live pixel-art fight. Feeds new matches to the queue and calls onResult
 * once each one's result is on screen.
 */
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
  const root = useRef<HTMLElement>(null);
  const controller = useRef<(results: GameResult[]) => void>(null);
  // What is on screen, and how far into its fight it is
  const playing = useRef<{
    elements: Record<string, HTMLElement>;
    queue: ReturnType<typeof createMatchQueue<GameResult>>;
    match?: FightMatch;
    time: number;
    still: MediaQueryList;
  }>(null);
  const report = useRef(onResult);
  report.current = onResult;
  // The last fight to finish here, for screen readers
  const [announced, setAnnounced] = useState<GameResult>();

  const store = useStore<RootState>();
  const dispatch = useAppDispatch();
  const lookSeed = useRouteLoaderData<typeof loader>("root")?.lookSeed ?? "";

  // The same name keeps the same look for as long as it is in the store
  const lookOf = (name: string) => {
    const known = store.getState().ui.looks[name];
    if (known) return known;
    const look = `${lookSeed}:${name}`;
    dispatch(addLook({ name, look }));
    return look;
  };

  useEffect(() => {
    const section = root.current!;
    const elements: Record<string, HTMLElement> = { arena: section };
    section
      .querySelectorAll<HTMLElement>("[data-el]")
      .forEach((x) => (elements[x.dataset.el!] = x));

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    const show = (game: GameResult, skip = false) => {
      const player = playing.current!;
      player.match = {
        a: lookOf(game.playerAName),
        am: game.playerAMove.toLowerCase() as FightMove,
        b: lookOf(game.playerBName),
        bm: game.playerBMove.toLowerCase() as FightMove,
        time: game.gameId,
      };
      elements.nameL.textContent = game.playerAName;
      elements.nameR.textContent = game.playerBName;
      const atResult = skip || still.matches;
      player.time = atResult ? RESULT_AT : 0;
      return atResult;
    };

    const queue = createMatchQueue<GameResult>(
      { show, cut: () => (playing.current!.time = RESULT_AT) },
      (game) => {
        setAnnounced(game);
        report.current(game);
      },
    );
    playing.current = { elements, queue, time: 0, still };

    let seen: string | undefined;
    controller.current = (latest) => {
      if (seen === undefined) {
        // Opening the page: fight the newest match, unless it was on screen
        // when the page was left
        if (latest[0].gameId === store.getState().ui.lastShownGameId) {
          show(latest[0], true);
        } else {
          queue.arrive(latest[0]);
        }
      } else {
        const end = latest.findIndex((x) => x.gameId === seen);
        latest
          .slice(0, end < 0 ? latest.length : end)
          .reverse()
          .forEach((x) => queue.arrive(x));
      }
      seen = latest[0].gameId;
    };

    const onMotion = () => still.matches && queue.cut();
    still.addEventListener("change", onMotion);

    return () => {
      still.removeEventListener("change", onMotion);
      queue.dispose();
      playing.current = null;
      delete section.dataset.look;
    };
  }, []);

  useAnimationFrame((_, delta) => {
    const player = playing.current;
    if (!player?.match) return;
    const { elements, queue, match, still } = player;
    // Motion caps delta, so a fight waits while its tab is in the background
    player.time += delta / 1000;
    if (still.matches) player.time = RESULT_AT;
    // Recorded once drawn, so a fight torn down before then still plays
    if (match.time !== store.getState().ui.lastShownGameId) {
      dispatch(setLastShownGameId(match.time!));
    }
    drawFight(elements, match, player.time, still.matches);
    if (player.time >= RESULT_AT) queue.finish();
  });

  useEffect(() => {
    controller.current?.(results);
  }, [results]);

  return (
    <section
      ref={root}
      aria-label="Match arena"
      className="relative overflow-hidden bg-violet text-white [--u:2.5px] min-[760px]:[--u:4px] min-[1000px]:[--u:5px] [&_canvas]:block [&_canvas]:h-full [&_canvas]:w-full [&_canvas]:[image-rendering:pixelated]"
    >
      <div
        data-el="right"
        className="absolute inset-0 bg-violet-deep [clip-path:polygon(54%_0%,100%_0%,100%_100%,46%_100%)]"
      />
      <div data-el="party" aria-hidden className="absolute inset-0">
        {CONFETTI.map((x, i) => (
          <div
            key={i}
            className="invisible absolute -top-[30px]"
            style={{
              left: x.left,
              width: x.size,
              height: x.size,
              background: x.color,
            }}
          />
        ))}
      </div>
      <div className="relative mx-auto max-w-[1180px] px-[clamp(12px,4vw,40px)] pt-6 pb-[26px]">
        <div className="min-h-11">{live && <LiveBadge />}</div>
        <h1
          data-el="wordRef"
          aria-hidden
          className="relative z-5 mt-2 min-h-[1.05em] text-center font-display text-[length:clamp(34px,7.2vw,88px)] leading-[1.02] font-normal"
        />
        <div
          data-el="stage"
          aria-hidden
          className="relative mx-auto mt-3 h-[calc(61*var(--u))] max-w-[1080px]"
        >
          <Fighter side="L" />
          <Fighter side="R" />
          {["itemL", "itemR"].map((name) => (
            <div
              key={name}
              data-el={name}
              className="invisible absolute top-0 left-0 z-1 size-[calc(18*var(--u))]"
            >
              <canvas width={18} height={18} />
            </div>
          ))}
          <div
            data-el="poof"
            className="invisible absolute bottom-[calc(-2*var(--u))] left-1/2 z-4 ml-[calc(-32*var(--u))] size-[calc(64*var(--u))]"
          >
            <canvas width={64} height={64} />
          </div>
        </div>
        <div className="mx-auto mt-3.5 flex max-w-[1080px] justify-between gap-4 text-center text-[length:clamp(18px,2.6vw,28px)] leading-[1.1] font-extrabold wrap-anywhere">
          <div
            data-el="nameL"
            className="min-w-0 flex-[0_1_calc(64*var(--u))]"
          />
          <div
            data-el="nameR"
            className="min-w-0 flex-[0_1_calc(64*var(--u))]"
          />
        </div>
      </div>
      {/* The fight is hidden from screen readers: read out its result instead */}
      <ResultAnnouncement match={announced} />
    </section>
  );
}

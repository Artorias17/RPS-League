import { useAnimationFrame } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useStore } from "react-redux";
import { useRouteLoaderData } from "react-router";
import type { loader } from "~/root";
import { useAppDispatch, type RootState } from "~/store";
import type { GameResult } from "~/store/types";
import { setLastShownGameId } from "~/store/uiSlice";
import { RESULT_AT, type FightMatch } from "./fightShared";
import type { FightView } from "./fightView";
import { createMatchQueue } from "./queue";

/** What is on screen, and how far into its fight it is. */
type Playback = {
  /** Undefined while it is still loading */
  view?: Pick<FightView, "draw" | "destroy">;
  reducedMotion: MediaQueryList;
  queue: ReturnType<typeof createMatchQueue<GameResult>>;
  /** Puts a match on screen. Returns true if it is already at its result */
  show: (game: GameResult, atResult?: boolean) => boolean;
  match?: FightMatch;
  time: number;
  /** The newest match handed to the queue */
  newestSeen?: string;
};

/**
 * Runs the fight inside `arenaRef`: queues new matches, draws every frame and
 * calls onResult once each one's result is on screen.
 */
export function useArenaFight(
  /** Newest first, never empty */
  results: GameResult[],
  onResult: (match: GameResult) => void,
) {
  const arenaRef = useRef<HTMLElement>(null);
  const playback = useRef<Playback>(null);
  const latestOnResult = useRef(onResult);
  latestOnResult.current = onResult;
  // The last fight to finish here, for screen readers
  const [announced, setAnnounced] = useState<GameResult>();

  const store = useStore<RootState>();
  const dispatch = useAppDispatch();
  const lookSeed = useRouteLoaderData<typeof loader>("root")?.lookSeed ?? "";

  // Set up once, when the arena appears
  useEffect(() => {
    const arena = arenaRef.current!;
    const nameA = arena.querySelector("[data-el=nameL]")!;
    const nameB = arena.querySelector("[data-el=nameR]")!;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const show = (game: GameResult, atResult = false) => {
      const current = playback.current!;
      current.match = {
        lookA: `${lookSeed}:${game.playerAName}`,
        moveA: game.playerAMove,
        lookB: `${lookSeed}:${game.playerBName}`,
        moveB: game.playerBMove,
        gameId: game.gameId,
      };
      nameA.textContent = game.playerAName;
      nameB.textContent = game.playerBName;
      const skip = atResult || reducedMotion.matches;
      current.time = skip ? RESULT_AT : 0;
      return skip;
    };

    const queue = createMatchQueue<GameResult>(
      { show, cut: () => (playback.current!.time = RESULT_AT) },
      (game) => {
        setAnnounced(game);
        latestOnResult.current(game);
      },
    );
    const current: Playback = { reducedMotion, queue, show, time: 0 };
    playback.current = current;

    // PixiJS needs a browser, so it is only loaded here
    let left = false;
    import("./fightView")
      .then(({ createFightView }) => createFightView(arena))
      .then((view) => {
        if (left) view.destroy();
        else current.view = view;
      })
      .catch((error) => {
        // Even if the art fails, results must still come through
        console.error("[Error] Failed to draw the fight:", error);
        current.view = { draw: () => {}, destroy: () => {} };
      });

    const cutIfReduced = () => reducedMotion.matches && queue.cut();
    reducedMotion.addEventListener("change", cutIfReduced);

    return () => {
      reducedMotion.removeEventListener("change", cutIfReduced);
      queue.dispose();
      left = true;
      current.view?.destroy();
      playback.current = null;
    };
  }, []);

  // Hand new matches to the queue
  useEffect(() => {
    const current = playback.current!;
    const { queue, show, newestSeen } = current;
    const newest = results[0];

    if (newestSeen === undefined) {
      // Opening the page: fight the newest match, unless it was on screen when
      // the page was left
      if (newest.gameId === store.getState().ui.lastShownGameId) {
        show(newest, true);
      } else {
        queue.arrive(newest);
      }
    } else {
      const end = results.findIndex((x) => x.gameId === newestSeen);
      results
        .slice(0, end < 0 ? results.length : end)
        .reverse()
        .forEach((game) => queue.arrive(game));
    }
    current.newestSeen = newest.gameId;
  }, [results]);

  useAnimationFrame((_, delta) => {
    const current = playback.current;
    if (!current?.match || !current.view) return;
    const { view, reducedMotion, queue, match } = current;
    // Motion caps delta, so a fight waits while its tab is in the background
    current.time += delta / 1000;
    if (reducedMotion.matches) current.time = RESULT_AT;
    // Recorded once drawn, so a fight torn down before then still plays
    if (match.gameId !== store.getState().ui.lastShownGameId) {
      dispatch(setLastShownGameId(match.gameId));
    }
    view.draw(match, current.time, reducedMotion.matches);
    if (current.time >= RESULT_AT) queue.finish();
  });

  return { arenaRef, announced };
}

import { Box } from "@mui/material";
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
import { CONFETTI, hidden, pixel } from "~/constants/arena";
import { colors, displayFont } from "~/constants/theme";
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
    <Box
      component="section"
      ref={root}
      aria-label="Match arena"
      sx={{
        position: "relative",
        overflow: "hidden",
        background: colors.violet,
        color: colors.white,
        "--u": "2.5px",
        "@media (min-width: 760px)": { "--u": "4px" },
        "@media (min-width: 1000px)": { "--u": "5px" },
        "& canvas": {
          display: "block",
          width: "100%",
          height: "100%",
          imageRendering: "pixelated",
        },
      }}
    >
      <Box
        data-el="right"
        sx={{
          position: "absolute",
          inset: 0,
          background: colors.violetDeep,
          clipPath: "polygon(54% 0%, 100% 0%, 100% 100%, 46% 100%)",
        }}
      />
      <Box data-el="party" aria-hidden sx={{ position: "absolute", inset: 0 }}>
        {CONFETTI.map((x, i) => (
          <Box
            key={i}
            sx={{
              ...hidden,
              top: -30,
              left: x.left,
              width: x.size,
              height: x.size,
              background: x.color,
            }}
          />
        ))}
      </Box>
      <Box
        sx={{
          position: "relative",
          maxWidth: 1180,
          mx: "auto",
          p: "24px clamp(12px, 4vw, 40px) 26px",
        }}
      >
        <Box sx={{ minHeight: 44 }}>{live && <LiveBadge />}</Box>
        <Box
          component="h1"
          data-el="wordRef"
          aria-hidden
          sx={{
            position: "relative",
            zIndex: 5,
            m: "8px 0 0",
            minHeight: "1.05em",
            textAlign: "center",
            fontFamily: displayFont,
            fontWeight: 400,
            fontSize: "clamp(34px, 7.2vw, 88px)",
            lineHeight: 1.02,
          }}
        />
        <Box
          data-el="stage"
          aria-hidden
          sx={{
            position: "relative",
            maxWidth: 1080,
            height: pixel(61),
            m: "12px auto 0",
          }}
        >
          <Fighter side="L" />
          <Fighter side="R" />
          {["itemL", "itemR"].map((name) => (
            <Box
              key={name}
              data-el={name}
              sx={{
                ...hidden,
                left: 0,
                top: 0,
                zIndex: 1,
                width: pixel(18),
                height: pixel(18),
              }}
            >
              <canvas width={18} height={18} />
            </Box>
          ))}
          <Box
            data-el="poof"
            sx={{
              ...hidden,
              left: "50%",
              bottom: pixel(-2),
              zIndex: 4,
              width: pixel(64),
              height: pixel(64),
              marginLeft: pixel(-32),
            }}
          >
            <canvas width={64} height={64} />
          </Box>
        </Box>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            gap: "16px",
            maxWidth: 1080,
            m: "14px auto 0",
            fontSize: "clamp(18px, 2.6vw, 28px)",
            fontWeight: 800,
            lineHeight: 1.1,
            textAlign: "center",
            overflowWrap: "anywhere",
          }}
        >
          <Box data-el="nameL" sx={{ flex: `0 1 ${pixel(64)}`, minWidth: 0 }} />
          <Box data-el="nameR" sx={{ flex: `0 1 ${pixel(64)}`, minWidth: 0 }} />
        </Box>
      </Box>
      {/* The fight is hidden from screen readers: read out its result instead */}
      <ResultAnnouncement match={announced} />
    </Box>
  );
}

// Everything that happens in a fight, as one GSAP timeline. Seeking it to any time
// shows the fight as it looks then.
//
// Positions are in art pixels: x from the left of the stage, y from the top of a
// player's sprite.
import { gsap } from "gsap";
import {
  BEAT,
  CLASH_AT,
  CONFETTI,
  GUST_AT,
  RESULT_AT,
  SHOOT_AT,
  THROW_AT,
} from "~/constants/arena";
import { Move } from "~/constants/moves";
import { MATCH_PLAYERS, Result, type MatchPlayer } from "~/constants/result";
import { colors, moveColors } from "~/constants/colors";
import type { GameResult } from "~/store/types";
import type { Actors } from "./actors";

// Frame numbers in the "hand" sprite sheet
const HAND = {
  ROCK: 0,
  PAPER: 1,
  SCISSORS: 2,
  scissorsOpen: 3,
  snowflake: 4,
  wrappedRock: 5,
  knockedScissors: 6,
  bonkingRock: 7,
};

const WINNING_LINES = {
  [Move.ROCK]: "Rock crushes scissors",
  [Move.PAPER]: "Paper wraps rock",
  [Move.SCISSORS]: "Scissors cut paper",
};

export type Layout = {
  /** In art pixels */
  stageWidth: number;
  /** The whole arena, in CSS pixels */
  width: number;
  height: number;
  /** Reduced motion is on */
  still: boolean;
};

type Timeline = gsap.core.Timeline;
type Item = Actors["items"][MatchPlayer];

/** One player's half of the stage */
type Half = {
  /** 1 when throwing to the right, -1 when throwing left */
  direction: 1 | -1;
  /** Turns a distance from this player's own edge into a stage position */
  fromEdge: (x: number) => number;
  middle: number;
  /** Where this player's item stops when the two meet */
  clashX: number;
};

function halfOf(matchPlayer: MatchPlayer, stageWidth: number): Half {
  const isPlayerA = matchPlayer === Result.PlayerA;
  const direction = isPlayerA ? 1 : -1;
  const middle = stageWidth / 2;
  return {
    direction,
    fromEdge: (x) => (isPlayerA ? x : stageWidth - x),
    middle,
    clashX: middle - direction * 8,
  };
}

export function createFightTimeline(
  actors: Actors,
  match: GameResult,
  { stageWidth, width, height, still }: Layout,
) {
  const { result, playerAMove, playerBMove } = match;
  const winner = result === Result.Draw ? undefined : result;
  // In a draw both threw the same
  const winningMove = result === Result.PlayerB ? playerBMove : playerAMove;
  const timeline = gsap.timeline({
    paused: true,
    defaults: { ease: "power1.out", immediateRender: false },
  });

  resetScene(actors, stageWidth);

  for (const matchPlayer of MATCH_PLAYERS) {
    const half = halfOf(matchPlayer, stageWidth);
    const item = actors.items[matchPlayer];
    const move = matchPlayer === Result.PlayerA ? playerAMove : playerBMove;
    const won = winner === matchPlayer;
    // A still frame could catch the beaten item mid-fall: never show it
    const hidden = still && winner !== undefined && !won;

    animatePlayer(timeline, actors.players[matchPlayer], half, won);
    throwItem(timeline, item, half, move, hidden);

    if (!winner) {
      timeline.set(item.item, { visible: false }, GUST_AT + 0.06);
    } else if (winningMove === Move.ROCK) {
      rockCrushesScissors(timeline, item, half, won);
    } else if (winningMove === Move.SCISSORS) {
      scissorsCutPaper(timeline, item, won);
    } else {
      paperWrapsRock(timeline, item, half, won);
    }

    if (won) {
      const from = winningMove === Move.PAPER ? half.middle : half.clashX;
      hopHome(timeline, item, half, from);
    }
  }

  puffAndShake(timeline, actors);
  announce(timeline, actors, winner && WINNING_LINES[winningMove]);
  colourHalves(timeline, actors, playerAMove, playerBMove);
  if (winner) growWinningHalf(timeline, actors, winner);
  dropConfetti(timeline, actors, winner, width, height);

  return timeline;
}

const splitAt = (seam: number) =>
  `polygon(${seam + 4}% 0%, 100% 0%, 100% 100%, ${seam - 4}% 100%)`;

/** How it all looks before anything happens */
function resetScene(actors: Actors, stageWidth: number) {
  const { arena, playerBHalf, headline, shaker, poof, confetti } = actors;
  arena.style.background = colors.violet;
  arena.style.color = colors.white;
  playerBHalf.style.background = colors.violetDeep;
  playerBHalf.style.clipPath = splitAt(50);
  headline.textContent = "";
  shaker.x = 0;
  poof.sprite.visible = false;
  poof.sprite.x = stageWidth / 2;
  for (const piece of confetti) piece.visible = false;
}

/** Counts, throws, then cheers or is knocked dizzy */
function animatePlayer(
  timeline: Timeline,
  { player, stars, state }: Actors["players"][MatchPlayer],
  { direction, fromEdge }: Half,
  won: boolean,
) {
  /** Steps through a sheet, one frame at each of the times */
  const play = (sheet: string, start: number, times: number[]) =>
    times.forEach((time, frame) =>
      timeline.set(state, { sheet, frame }, start + time),
    );

  player.x = fromEdge(0);
  stars.visible = false;
  Object.assign(state, { sheet: "count", frame: 0 });

  for (const beat of [0, BEAT, BEAT * 2]) {
    play("count", beat, [0, 0.09, 0.22, 0.29]);
  }
  play("throw", SHOOT_AT, [0, 0.09, 0.16, 0.21, 0.36, 0.46]);
  timeline.set(state, { sheet: "idle" }, SHOOT_AT + 0.62);

  if (won) {
    timeline.set(state, { sheet: "cheer" }, GUST_AT + 0.5);
    return;
  }
  // In a draw both players end up here
  play("tumble", GUST_AT + 0.04, [0, 0.07, 0.16, 0.24, 0.33]);
  timeline.set(state, { sheet: "dizzy" }, GUST_AT + 0.48);
  timeline.set(stars, { visible: true }, GUST_AT + 0.48);
  timeline.fromTo(
    player,
    { x: player.x },
    { x: player.x - direction * 3, duration: 0.3 },
    GUST_AT + 0.04,
  );
}

/** Whipped out from behind the back, thrown, and squashed by the clash */
function throwItem(
  timeline: Timeline,
  { item, sprite, state }: Item,
  { direction, fromEdge, clashX }: Half,
  move: Move,
  hidden: boolean,
) {
  item.position.set(fromEdge(11), 27);
  item.scale.set(1);
  Object.assign(item, { angle: -40 * direction, alpha: 1, zIndex: 1 });
  item.visible = false;
  sprite.y = 0;
  state.frame = HAND[move];

  if (!hidden) timeline.set(item, { visible: true }, SHOOT_AT);
  timeline.set(
    item,
    { x: fromEdge(14), y: 18, angle: -15 * direction },
    SHOOT_AT + 0.09,
  );
  timeline.set(item, { zIndex: 3 }, THROW_AT); // in front of the player

  // Scissors stay upright, so the blades never point at anyone
  const spin = (move === Move.SCISSORS ? -18 : -360) * direction;
  timeline.fromTo(
    item,
    { x: fromEdge(56), angle: spin },
    { x: clashX, angle: 0, ease: "none", duration: 0.34 },
    THROW_AT,
  );
  // up, then down
  timeline.fromTo(item, { y: 29 }, { y: 14, duration: 0.17 }, THROW_AT);
  timeline.fromTo(
    item,
    { y: 14 },
    { y: 26, ease: "power1.in", duration: 0.17 },
    THROW_AT + 0.17,
  );
  timeline.fromTo(
    item.scale,
    { x: 0.7, y: 1.2 },
    { x: 1, y: 1, ease: "elastic.out(1, 0.4)", duration: 0.3 },
    CLASH_AT,
  );
}

function rockCrushesScissors(
  timeline: Timeline,
  { item, state }: Item,
  { direction, clashX }: Half,
  won: boolean,
) {
  const hitAt = CLASH_AT + 0.06;
  if (won) {
    timeline.set(state, { frame: HAND.bonkingRock }, hitAt);
    return;
  }
  // Bonked straight up and away, never towards a player
  timeline.set(state, { frame: HAND.knockedScissors }, hitAt);
  timeline.fromTo(
    item,
    { x: clashX, y: 26, angle: 0 },
    { x: clashX - direction * 6, y: -27, angle: 900, duration: 0.6 },
    hitAt,
  );
  timeline.fromTo(
    item,
    { alpha: 1 },
    { alpha: 0, duration: 0.2 },
    CLASH_AT + 0.46,
  );
}

function scissorsCutPaper(
  timeline: Timeline,
  { item, state }: Item,
  won: boolean,
) {
  if (won) {
    // open and shut three times
    for (let snip = 0; snip <= 6; snip++) {
      const open = snip % 2 === 0 && snip < 6;
      const frame = open ? HAND.scissorsOpen : HAND.SCISSORS;
      timeline.set(state, { frame }, CLASH_AT + 0.04 + snip * 0.06);
    }
    return;
  }
  // The paper shudders, turns into a snowflake and drifts down
  timeline.fromTo(
    item,
    { angle: -9 },
    { angle: 9, repeat: 5, yoyo: true, duration: 0.06 },
    CLASH_AT + 0.04,
  );
  timeline.set(state, { frame: HAND.snowflake }, GUST_AT - 0.02);
  timeline.fromTo(
    item.scale,
    { x: 0.5, y: 0.5 },
    { x: 1, y: 1, ease: "back.out(3)", duration: 0.25 },
    GUST_AT - 0.02,
  );
  timeline.fromTo(
    item,
    { y: 26, angle: 0 },
    { y: 44, angle: 120, ease: "sine.inOut", duration: 1.2 },
    GUST_AT + 0.25,
  );
  timeline.fromTo(
    item,
    { alpha: 1 },
    { alpha: 0, duration: 0.35 },
    GUST_AT + 1.1,
  );
}

/** The two become one parcel in the middle */
function paperWrapsRock(
  timeline: Timeline,
  { item, state }: Item,
  { middle, clashX }: Half,
  won: boolean,
) {
  timeline.fromTo(
    item,
    { x: clashX },
    { x: middle, ease: "power1.in", duration: 0.16 },
    CLASH_AT + 0.08,
  );
  const wrappedAt = CLASH_AT + 0.24;
  if (!won) {
    timeline.set(item, { visible: false }, wrappedAt);
    return;
  }
  timeline.set(state, { frame: HAND.wrappedRock }, wrappedAt);
  timeline.fromTo(
    item.scale,
    { x: 0.6, y: 0.6 },
    { x: 1, y: 1, ease: "back.out(3.5)", duration: 0.25 },
    wrappedAt,
  );
}

/** The winning item hops back to its player and gets held up */
function hopHome(
  timeline: Timeline,
  { item }: Item,
  { fromEdge }: Half,
  from: number,
) {
  const at = GUST_AT + 0.12;
  timeline.fromTo(
    item,
    { x: from },
    { x: fromEdge(55), ease: "none", duration: 0.38 },
    at,
  );
  timeline.fromTo(item, { y: 26 }, { y: 8, duration: 0.19 }, at);
  timeline.fromTo(
    item,
    { y: 8 },
    { y: 25, ease: "power1.in", duration: 0.19 },
    at + 0.19,
  );
}

/** A small puff at the clash, then a big one with a gust that shakes the stage */
function puffAndShake(timeline: Timeline, { poof, shaker }: Actors) {
  const { sprite, state } = poof;

  timeline.set(sprite, { visible: true }, CLASH_AT);
  timeline.set(sprite.scale, { x: 0.5, y: 0.5 }, CLASH_AT);
  timeline.set(state, { frame: 0 }, CLASH_AT);
  timeline.set(sprite, { visible: false }, CLASH_AT + 0.1);

  timeline.set(sprite, { visible: true }, GUST_AT);
  timeline.fromTo(
    sprite.scale,
    { x: 0.6, y: 0.6 },
    { x: 1, y: 1, duration: 0.45 },
    GUST_AT,
  );
  for (let frame = 1; frame <= 5; frame++) {
    timeline.set(state, { frame }, GUST_AT + (frame - 1) * 0.09);
  }
  timeline.set(sprite, { visible: false }, GUST_AT + 0.45);

  timeline.fromTo(
    shaker,
    { x: -2 },
    { x: 2, repeat: 5, yoyo: true, ease: "none", duration: 0.05 },
    GUST_AT,
  );
  timeline.set(shaker, { x: 0 }, GUST_AT + 0.3);
}

/** Each new line above the fight pops in, tilting the other way from the last */
function announce(
  timeline: Timeline,
  { headline }: Actors,
  winningLine: string | undefined,
) {
  const lines: [at: number, text: string, tilt: number][] = [
    [0, "Rock", -4],
    [BEAT, "Paper", 4],
    [BEAT * 2, "Scissors", -4],
    [SHOOT_AT, "Shoot!", 4],
    winningLine
      ? [CLASH_AT, winningLine, -4]
      : [CLASH_AT, "Double knockout", 4],
  ];
  for (const [at, text, tilt] of lines) {
    timeline.set(headline, { textContent: text }, at);
    timeline.fromTo(
      headline,
      { rotation: tilt, scale: 0.55 },
      { rotation: 0, scale: 1, ease: "back.out(3)", duration: 0.3 },
      at,
    );
  }
}

/** The moves' colours appear with the items */
function colourHalves(
  timeline: Timeline,
  { arena, playerBHalf }: Actors,
  playerAMove: Move,
  playerBMove: Move,
) {
  const background = moveColors[playerAMove].full;
  timeline.set(arena, { background, color: colors.ink }, SHOOT_AT);
  timeline.set(
    playerBHalf,
    { background: moveColors[playerBMove].full },
    SHOOT_AT,
  );
}

function growWinningHalf(
  timeline: Timeline,
  { playerBHalf }: Actors,
  winner: MatchPlayer,
) {
  const seam = winner === Result.PlayerA ? 60 : 40;
  timeline.fromTo(
    playerBHalf,
    { clipPath: splitAt(50) },
    { clipPath: splitAt(seam), ease: "back.out(2)", duration: 0.5 },
    GUST_AT,
  );
}

/** Falls on the winner's side, staggered so it doesn't drop as one sheet */
function dropConfetti(
  timeline: Timeline,
  { confetti }: Actors,
  winner: MatchPlayer | undefined,
  width: number,
  height: number,
) {
  confetti.forEach((piece, i) => {
    const { left, size } = CONFETTI[i];
    const shift = winner === Result.PlayerA ? 0 : width * 0.4;
    piece.x = (parseFloat(left) / 100) * width + size / 2 + shift;
    if (!winner) return;

    const at = RESULT_AT + 0.02 + (i % 7) * 0.07;
    const top = -30 + size / 2;
    timeline.set(piece, { visible: true }, at);
    timeline.fromTo(
      piece,
      { y: top, angle: 0 },
      {
        y: top + height + 60,
        angle: 400 + i * 40,
        ease: "power1.in",
        duration: 1.7 + (i % 5) * 0.25,
      },
      at,
    );
  });
}

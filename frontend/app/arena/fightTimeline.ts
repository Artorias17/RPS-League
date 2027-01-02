// Everything that happens in a fight, as one GSAP timeline. Seeking it to any time
// shows the fight as it looks then.
//
// Positions are in art pixels: x from the left of the stage, y from the top of a
// player's sprite.
import { gsap } from "gsap";
import { CONFETTI } from "~/constants/arena";
import { Move } from "~/constants/moves";
import { colors, moveColors } from "~/constants/theme";
import type { Actors } from "./fightActors";
import {
  BEAT,
  CLASH_AT,
  GUST_AT,
  outcomeOf,
  RESULT_AT,
  SHOOT_AT,
  SIDES,
  THROW_AT,
  type FightMatch,
  type Side,
} from "./fightShared";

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

const splitAt = (seam: number) =>
  `polygon(${seam + 4}% 0%, 100% 0%, 100% 100%, ${seam - 4}% 100%)`;

export type Layout = {
  /** In art pixels */
  stageWidth: number;
  /** The whole arena, in CSS pixels */
  width: number;
  height: number;
  /** Reduced motion is on */
  still: boolean;
};

export function createFightTimeline(
  actors: Actors,
  match: FightMatch,
  { stageWidth, width, height, still }: Layout,
) {
  const { winner, winningMove } = outcomeOf(match);
  const { players, items, poof, shaker, arena, headline, rightHalf } = actors;
  const timeline = gsap.timeline({
    paused: true,
    defaults: { ease: "power1.out", immediateRender: false },
  });

  /** Changes something at time `at`. */
  const set = (target: object, values: gsap.TweenVars, at: number) =>
    timeline.set(target, values, at);
  /** Moves something from one set of values to another, starting at `at`. */
  const move = (
    target: object,
    from: gsap.TweenVars,
    to: gsap.TweenVars,
    at: number,
    duration: number,
  ) => timeline.fromTo(target, from, { ...to, duration }, at);
  /** Steps through a player's sheet, one frame at each of the times. */
  const play = (side: Side, sheet: string, from: number, times: number[]) =>
    times.forEach((time, frame) =>
      set(players[side].state, { sheet, frame }, from + time),
    );

  const artX = (side: Side, x: number) => (side === "L" ? x : stageWidth - x);
  /** 1 for the player throwing to the right, -1 for the one throwing left. */
  const facing = (side: Side) => (side === "L" ? 1 : -1);
  const middle = stageWidth / 2;

  // How it all looks before anything happens
  arena.style.background = colors.violet;
  arena.style.color = colors.white;
  rightHalf.style.background = colors.violetDeep;
  rightHalf.style.clipPath = splitAt(50);
  headline.textContent = "";
  shaker.x = 0;
  poof.sprite.visible = false;
  poof.sprite.x = middle;

  for (const side of SIDES) {
    const thrown = side === "L" ? match.moveA : match.moveB;
    const won = winner === side;
    const lost = !won; // in a draw both go down
    const dir = facing(side);
    const clashX = middle - dir * 8;
    const { player, stars, state } = players[side];
    const { item, sprite, state: hand } = items[side];

    // The player counts, throws, then cheers or is knocked dizzy
    player.x = artX(side, 0);
    stars.visible = false;
    Object.assign(state, { sheet: "count", frame: 0 });
    for (const beat of [0, BEAT, BEAT * 2]) {
      play(side, "count", beat, [0, 0.09, 0.22, 0.29]);
    }
    play(side, "throw", SHOOT_AT, [0, 0.09, 0.16, 0.21, 0.36, 0.46]);
    set(state, { sheet: "idle" }, SHOOT_AT + 0.62);
    if (lost) {
      play(side, "tumble", GUST_AT + 0.04, [0, 0.07, 0.16, 0.24, 0.33]);
      set(state, { sheet: "dizzy" }, GUST_AT + 0.48);
      set(stars, { visible: true }, GUST_AT + 0.48);
      // the gust bowls them over
      const slid = player.x - dir * 3;
      move(player, { x: player.x }, { x: slid }, GUST_AT + 0.04, 0.3);
    } else {
      set(state, { sheet: "cheer" }, GUST_AT + 0.5);
    }

    // The item is whipped out from behind the back, then thrown. Scissors stay
    // upright, so the blades never point at anyone
    item.position.set(artX(side, 11), 27);
    item.scale.set(1);
    Object.assign(item, { angle: -40 * dir, alpha: 1, zIndex: 1 });
    item.visible = false;
    sprite.y = 0;
    hand.frame = HAND[thrown];
    // A still frame could catch the beaten item mid-fall: never show it
    if (!(still && winner && lost)) {
      set(item, { visible: true }, SHOOT_AT);
    }
    set(item, { x: artX(side, 14), y: 18, angle: -15 * dir }, SHOOT_AT + 0.09);
    set(item, { zIndex: 3 }, THROW_AT); // in front of the player from here
    const spin = (thrown === Move.SCISSORS ? -18 : -360) * dir;
    move(
      item,
      { x: artX(side, 56), angle: spin },
      { x: clashX, angle: 0, ease: "none" },
      THROW_AT,
      0.34,
    );
    move(item, { y: 29 }, { y: 14, ease: "power1.out" }, THROW_AT, 0.17);
    move(item, { y: 14 }, { y: 26, ease: "power1.in" }, THROW_AT + 0.17, 0.17);
    // squashed by the clash
    move(
      item.scale,
      { x: 0.7, y: 1.2 },
      { x: 1, y: 1, ease: "elastic.out(1, 0.4)" },
      CLASH_AT,
      0.3,
    );

    if (!winner) {
      set(item, { visible: false }, GUST_AT + 0.06); // both items vanish
    } else if (winningMove === Move.ROCK) {
      const hitAt = CLASH_AT + 0.06;
      set(
        hand,
        { frame: won ? HAND.bonkingRock : HAND.knockedScissors },
        hitAt,
      );
      if (lost) {
        // scissors are bonked straight up and away, never towards a player
        move(
          item,
          { x: clashX, y: 26, angle: 0 },
          { x: clashX - dir * 6, y: -27, angle: 900 },
          hitAt,
          0.6,
        );
        move(item, { alpha: 1 }, { alpha: 0 }, CLASH_AT + 0.46, 0.2);
      }
    } else if (winningMove === Move.SCISSORS) {
      if (won) {
        for (let snip = 0; snip <= 6; snip++) {
          const open = snip % 2 === 0 && snip < 6;
          const frame = open ? HAND.scissorsOpen : HAND.SCISSORS;
          set(hand, { frame }, CLASH_AT + 0.04 + snip * 0.06);
        }
      } else {
        // paper shudders, then drifts down as a snowflake
        move(
          item,
          { angle: -9 },
          { angle: 9, repeat: 5, yoyo: true },
          CLASH_AT + 0.04,
          0.06,
        );
        set(hand, { frame: HAND.snowflake }, GUST_AT - 0.02);
        move(
          item.scale,
          { x: 0.5, y: 0.5 },
          { x: 1, y: 1, ease: "back.out(3)" },
          GUST_AT - 0.02,
          0.25,
        );
        move(
          item,
          { y: 26, angle: 0 },
          { y: 44, angle: 120, ease: "sine.inOut" },
          GUST_AT + 0.25,
          1.2,
        );
        move(item, { alpha: 1 }, { alpha: 0 }, GUST_AT + 1.1, 0.35);
      }
    } else {
      // paper wraps the rock up, and the two become one parcel in the middle
      move(
        item,
        { x: clashX },
        { x: middle, ease: "power1.in" },
        CLASH_AT + 0.08,
        0.16,
      );
      if (won) {
        set(hand, { frame: HAND.wrappedRock }, CLASH_AT + 0.24);
        move(
          item.scale,
          { x: 0.6, y: 0.6 },
          { x: 1, y: 1, ease: "back.out(3.5)" },
          CLASH_AT + 0.24,
          0.25,
        );
      } else {
        set(item, { visible: false }, CLASH_AT + 0.24);
      }
    }

    if (won) {
      // the winning item hops home and gets held up
      const from = winningMove === Move.PAPER ? middle : clashX;
      const home = { x: artX(side, 55), ease: "none" };
      move(item, { x: from }, home, GUST_AT + 0.12, 0.38);
      move(item, { y: 26 }, { y: 8, ease: "power1.out" }, GUST_AT + 0.12, 0.19);
      move(item, { y: 8 }, { y: 25, ease: "power1.in" }, GUST_AT + 0.31, 0.19);
    }
  }

  // A small puff at the clash, then a big one with the gust
  set(poof.sprite, { visible: true }, CLASH_AT);
  set(poof.sprite.scale, { x: 0.5, y: 0.5 }, CLASH_AT);
  set(poof.state, { frame: 0 }, CLASH_AT);
  set(poof.sprite, { visible: false }, CLASH_AT + 0.1);
  set(poof.sprite, { visible: true }, GUST_AT);
  move(
    poof.sprite.scale,
    { x: 0.6, y: 0.6 },
    { x: 1, y: 1, ease: "power1.out" },
    GUST_AT,
    0.45,
  );
  for (let frame = 1; frame <= 5; frame++) {
    set(poof.state, { frame }, GUST_AT + (frame - 1) * 0.09);
  }
  set(poof.sprite, { visible: false }, GUST_AT + 0.45);

  move(
    shaker,
    { x: -2 },
    { x: 2, repeat: 5, yoyo: true, ease: "none" },
    GUST_AT,
    0.05,
  );
  set(shaker, { x: 0 }, GUST_AT + 0.3);

  // Each new line above the fight pops in, tilting the other way from the last
  const lines: [at: number, text: string, tilt: number][] = [
    [0, "Rock", -4],
    [BEAT, "Paper", 4],
    [BEAT * 2, "Scissors", -4],
    [SHOOT_AT, "Shoot!", 4],
    winner
      ? [CLASH_AT, WINNING_LINES[winningMove], -4]
      : [CLASH_AT, "Double knockout", 4],
  ];
  for (const [at, text, tilt] of lines) {
    set(headline, { textContent: text }, at);
    move(
      headline,
      { rotation: tilt, scale: 0.55 },
      { rotation: 0, scale: 1, ease: "back.out(3)" },
      at,
      0.3,
    );
  }

  // The moves' colours appear with the items
  const { full: left } = moveColors[match.moveA];
  const { full: right } = moveColors[match.moveB];
  set(arena, { background: left, color: colors.ink }, SHOOT_AT);
  set(rightHalf, { background: right }, SHOOT_AT);

  if (winner) {
    // the winner's half grows, and confetti falls on their side
    move(
      rightHalf,
      { clipPath: splitAt(50) },
      { clipPath: splitAt(winner === "L" ? 60 : 40), ease: "back.out(2)" },
      GUST_AT,
      0.5,
    );
  }
  actors.confetti.forEach((piece, i) => {
    const { left, size } = CONFETTI[i];
    const shift = winner === "L" ? 0 : width * 0.4;
    piece.x = (parseFloat(left) / 100) * width + size / 2 + shift;
    piece.visible = false;
    if (!winner) return;
    // staggered, so the pieces don't fall as one sheet
    const at = RESULT_AT + 0.02 + (i % 7) * 0.07;
    const top = -30 + size / 2;
    set(piece, { visible: true }, at);
    move(
      piece,
      { y: top, angle: 0 },
      { y: top + height + 60, angle: 400 + i * 40, ease: "power1.in" },
      at,
      1.7 + (i % 5) * 0.25,
    );
  });

  return timeline;
}

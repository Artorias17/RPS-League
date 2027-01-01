// The RPS League fight. drawFight() renders it as it looks t seconds in, so there is
// no timeline to build, seek or rebuild: call it every frame with the current time.
import { sprites } from "./sprites.js";
import {
  back,
  elastic,
  in1,
  in2,
  linear,
  out1,
  out2,
  shake,
  sine,
  step,
  tween,
} from "./tween";

export type FightMove = "rock" | "paper" | "scissors";
export type FightMatch = {
  a: string;
  am: FightMove;
  b: string;
  bm: FightMove;
  time?: string;
};

export const BEATS: Record<FightMove, FightMove> = {
  rock: "scissors",
  paper: "rock",
  scissors: "paper",
};
const COLORS = { rock: "#FF9142", paper: "#4DB5FF", scissors: "#FF7AA8" };
const VERBS = {
  rock: "Rock crushes scissors",
  paper: "Paper wraps rock",
  scissors: "Scissors cut paper",
};
const FACE = { rock: 0, paper: 1, scissors: 2 };
const LOOP: Record<string, number> = { idle: 417, dizzy: 200, cheer: 112 };

// When each part starts, in seconds
const BEAT = 0.45; // count
const SHOOT = BEAT * 3;
const THROW = SHOOT + 0.16; // items leave the hands
const CLASH = THROW + 0.34;
const GUST = CLASH + 0.44;
export const RESULT_AT = GUST + 0.52;

function place(
  el: HTMLElement,
  visible: boolean,
  transform = "none",
  opacity = 1,
) {
  el.style.visibility = visible ? "visible" : "hidden";
  el.style.transform = transform;
  el.style.opacity = String(opacity);
}

/**
 * `e` holds the arena's elements by data-el name. With `still` (reduced motion)
 * the looping sprites hold their first frame and the beaten item is left out.
 */
export function drawFight(
  e: Record<string, HTMLElement>,
  m: FightMatch,
  t: number,
  still = false,
) {
  const W = e.stage.clientWidth;
  const H = e.stage.clientHeight;
  const u = e.refL.clientWidth / 64;
  const arenaW = e.arena.clientWidth;
  const arenaH = e.arena.clientHeight;
  const Y = (py: number) => H - (56 - py) * u;
  const now = still ? 0 : performance.now();

  const draw = m.am === m.bm;
  const aWins = BEATS[m.am] === m.bm;
  const winning = aWins ? m.am : m.bm;

  (["L", "R"] as const).forEach((k) => {
    const left = k === "L";
    const dir = left ? 1 : -1;
    const move = left ? m.am : m.bm;
    const win = !draw && left === aWins;
    const lose = !win;
    const X = (px: number) => (left ? px * u : W - px * u);

    // the player
    let sheet = "idle";
    let f = 0;
    if (t < SHOOT) {
      sheet = "count";
      f = step(t % BEAT, [0, 0.09, 0.22, 0.29]);
    } else if (lose && t >= GUST + 0.04) {
      sheet = t >= GUST + 0.48 ? "dizzy" : "tumble";
      f = step(t - GUST - 0.04, [0, 0.07, 0.16, 0.24, 0.33]);
    } else if (win && t >= GUST + 0.5) {
      sheet = "cheer";
    } else if (t < SHOOT + 0.62) {
      sheet = "throw";
      f = step(t - SHOOT, [0, 0.09, 0.16, 0.21, 0.36, 0.46]);
    }
    if (LOOP[sheet]) f = Math.floor(now / LOOP[sheet]) % sprites.count(sheet);

    // whipped out from behind the back, then thrown; scissors stay upright so the blades never point at anyone
    const meet = W / 2 - dir * 8 * u;
    let face = FACE[move];
    let x = X(11);
    let y = Y(27);
    let rotation = -40 * dir;
    let scaleX = 1;
    let scaleY = 1;
    let opacity = 1;
    let visible = t >= SHOOT;
    if (t >= SHOOT + 0.09) {
      x = X(14);
      y = Y(18);
      rotation = -15 * dir;
    }
    if (t >= THROW) {
      x = tween(t, THROW, 0.34, X(56), meet, linear);
      y =
        t < THROW + 0.17
          ? tween(t, THROW, 0.17, Y(29), Y(14), out2)
          : tween(t, THROW + 0.17, 0.17, Y(14), Y(26), in2);
      const spin = (move === "scissors" ? -18 : -360) * dir;
      rotation = tween(t, THROW, 0.34, spin, 0, linear);
    }

    // the clash
    if (t >= CLASH) {
      scaleX = tween(t, CLASH, 0.3, 0.7, 1, elastic);
      scaleY = tween(t, CLASH, 0.3, 1.2, 1, elastic);
    }
    if (draw) {
      visible &&= t < GUST + 0.06;
    } else if (winning === "rock") {
      // bonked straight up and away, never towards a player
      if (t >= CLASH + 0.06) {
        face = win ? 7 : 6;
        if (lose) {
          x = tween(t, CLASH + 0.06, 0.6, meet, meet - dir * 6 * u);
          y = tween(t, CLASH + 0.06, 0.6, Y(26), -22 * u);
          rotation = tween(t, CLASH + 0.06, 0.6, 0, 900);
          opacity = tween(t, CLASH + 0.46, 0.2, 1, 0);
        }
      }
    } else if (winning === "scissors") {
      if (win && t >= CLASH + 0.04) {
        const snip = Math.floor((t - CLASH - 0.04) / 0.06);
        face = snip < 6 && snip % 2 === 0 ? 3 : 2;
      }
      if (lose && t >= CLASH + 0.04) {
        rotation =
          t < CLASH + 0.4 ? shake(t, CLASH + 0.04, 0.06, -9, 9, out1) : -9;
      }
      // cut into a paper snowflake that drifts down
      if (lose && t >= GUST - 0.02) {
        face = 4;
        scaleX = scaleY = tween(t, GUST - 0.02, 0.25, 0.5, 1, back(3));
        rotation = tween(t, GUST + 0.25, 1.2, 0, 120, sine);
        y = tween(t, GUST + 0.25, 1.2, Y(26), Y(44), sine);
        opacity = tween(t, GUST + 1.1, 0.35, 1, 0);
      }
    } else {
      // paper wraps the rock up
      x =
        t >= CLASH + 0.08 ? tween(t, CLASH + 0.08, 0.16, meet, W / 2, in2) : x;
      if (t >= CLASH + 0.24) {
        if (lose) visible = false;
        else {
          face = 5;
          scaleX = scaleY = tween(t, CLASH + 0.24, 0.25, 0.6, 1, back(3.5));
        }
      }
    }

    // the winning item hops home and gets held up
    if (win && t >= GUST + 0.12) {
      const from = winning === "paper" ? W / 2 : meet;
      x = tween(t, GUST + 0.12, 0.38, from, X(55), linear);
      y =
        t < GUST + 0.31
          ? tween(t, GUST + 0.12, 0.19, Y(26), Y(8), out2)
          : tween(t, GUST + 0.31, 0.19, Y(8), Y(25), in2);
    }
    // A still frame can catch the beaten item mid-fall: leave it out
    if (still && lose && !draw) visible = false;

    sprites.draw(
      e[`body${k}`] as HTMLCanvasElement,
      sheet,
      f,
      left ? m.a : m.b,
    );
    const item = e[`item${k}`];
    const canvas = item.firstElementChild as HTMLCanvasElement;
    sprites.draw(canvas, "hand", face);
    canvas.style.transform =
      win && t >= GUST + 0.5
        ? `translateY(calc(${[0, -2, -3, -2][f % 4]} * var(--u)))`
        : "none";
    item.style.zIndex = t >= THROW ? "3" : "1";
    place(
      item,
      visible && opacity > 0,
      `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${rotation}deg) scale(${scaleX}, ${scaleY})`,
      opacity,
    );

    // the gust bowls the loser over
    const slide = lose ? tween(t, GUST + 0.04, 0.3, 0, -dir * 3 * u, out2) : 0;
    e[`ref${k}`].style.transform = `translateX(${slide}px)`;
    const stars = e[`stars${k}`];
    stars.style.visibility = lose && t >= GUST + 0.48 ? "visible" : "hidden";
    sprites.draw(
      stars.firstElementChild as HTMLCanvasElement,
      "stars",
      Math.floor(now / 90) % 8,
    );
  });

  // the poof
  const small = t >= CLASH && t < CLASH + 0.1;
  const big = t >= GUST && t < GUST + 0.45;
  const size = big ? tween(t, GUST, 0.45, 0.6, 1, out2) : 0.5;
  place(e.poof, small || big, `scale(${size})`);
  sprites.draw(
    e.poof.firstElementChild as HTMLCanvasElement,
    "poof",
    t < GUST ? 0 : Math.min(5, Math.floor((t - GUST) / 0.09) + 1),
  );

  const quake =
    t >= GUST && t < GUST + 0.3
      ? shake(t, GUST, 0.05, -2 * u, 2 * u, linear)
      : 0;
  e.stage.style.transform = `translateX(${quake}px)`;

  // confetti
  [...e.party.children].forEach((bit, i) => {
    const start = RESULT_AT + 0.02 + (i % 7) * 0.07;
    const p = tween(t, start, 1.7 + (i % 5) * 0.25, 0, 1, in1);
    place(
      bit as HTMLElement,
      !draw && t >= start,
      `translate(${aWins ? 0 : arenaW * 0.4}px, ${(arenaH + 60) * p}px) rotate(${(400 + i * 40) * p}deg)`,
    );
  });

  // the headline
  const n =
    t < SHOOT ? step(t, [0, BEAT, BEAT * 2]) : t < CLASH ? 3 : draw ? 5 : 4;
  const said = [0, BEAT, BEAT * 2, SHOOT, CLASH, CLASH][n];
  const tilt = tween(t, said, 0.3, n % 2 ? 4 : -4, 0, back(3));
  e.wordRef.style.transform = `rotate(${tilt}deg) scale(${tween(t, said, 0.3, 0.55, 1, back(3))})`;

  // the split background
  const shown = t >= SHOOT;
  const seam = tween(t, GUST, 0.5, 50, draw ? 50 : aWins ? 60 : 40, back(2));
  const word = [
    "Rock",
    "Paper",
    "Scissors",
    "Shoot!",
    VERBS[winning],
    "Double knockout",
  ][n];
  const look = [word, shown, seam, m.time].join();
  if (look === e.arena.dataset.look) return;
  e.arena.dataset.look = look;
  e.wordRef.textContent = word;
  e.arena.style.background = shown ? COLORS[m.am] : "#5B3FD6";
  e.arena.style.color = shown ? "#231942" : "#FFFFFF";
  e.right.style.background = shown ? COLORS[m.bm] : "#4A30BD";
  e.right.style.clipPath = `polygon(${seam + 4}% 0%, 100% 0%, 100% 100%, ${seam - 4}% 100%)`;
}

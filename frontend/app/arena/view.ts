// Draws the fight on a PixiJS canvas, at whatever time it is told.
import { Application } from "pixi.js";
import { MATCH_PLAYERS, Result } from "~/constants/result";
import type { GameResult } from "~/store/types";
import { createActors } from "./actors";
import { createFightTimeline } from "./timeline";
import { framesOf, loadSprites } from "./sprites";

// Sheets that repeat, with how long each of their frames lasts in ms. They run
// on the clock, not on the timeline, so they go on after the fight is over
const LOOP_FRAME_MS: Record<string, number> = {
  idle: 417,
  dizzy: 200,
  cheer: 112,
  stars: 90,
};
const loopFrame = (sheet: string, now: number) =>
  Math.floor(now / LOOP_FRAME_MS[sheet]) % framesOf(sheet).length;

export async function createFightView(arena: HTMLElement, lookSeed: string) {
  await loadSprites();
  const app = new Application();
  await app.init({
    preference: "webgl",
    backgroundAlpha: 0,
    antialias: false,
    autoDensity: true,
    resolution: window.devicePixelRatio,
    autoStart: false,
  });
  arena.querySelector("[data-el=art]")!.appendChild(app.canvas);

  const actors = createActors(arena);
  const { stage, world, players, items, poof } = actors;
  app.stage.addChild(...actors.confetti, world);

  let timeline: ReturnType<typeof createFightTimeline> | undefined;
  let timelineFor = "";

  return {
    /** Draws the fight as it looks t seconds in. */
    draw(match: GameResult, t: number, still: boolean) {
      const { clientWidth: width, clientHeight: height } = arena;
      const pixel = stage.clientHeight / 61;
      const stageWidth = stage.clientWidth / pixel;

      // Positions depend on the sizes, so a resize needs a new timeline
      const needed = [match.gameId, width, height, stageWidth, still].join();
      if (needed !== timelineFor) {
        timelineFor = needed;
        timeline?.kill();
        app.renderer.resize(width, height);
        const layout = { stageWidth, width, height, still };
        timeline = createFightTimeline(actors, match, layout);
      }
      timeline!.time(t);

      const now = still ? 0 : performance.now();
      for (const matchPlayer of MATCH_PLAYERS) {
        const { body, stars, state, wearing, wear } = players[matchPlayer];
        const name =
          matchPlayer === Result.PlayerA
            ? match.playerAName
            : match.playerBName;
        wear(`${lookSeed}:${name}`);
        const loops = state.sheet in LOOP_FRAME_MS;
        const frame = loops ? loopFrame(state.sheet, now) : state.frame;
        body.texture = framesOf(state.sheet, wearing.hairstyle)[frame];
        stars.texture = framesOf("stars")[loopFrame("stars", now)];

        const { sprite, state: hand } = items[matchPlayer];
        sprite.texture = framesOf("hand")[hand.frame];
        sprite.y = state.sheet === "cheer" ? [0, -2, -3, -2][frame % 4] : 0;
      }
      poof.sprite.texture = framesOf("poof")[poof.state.frame];

      const box = stage.getBoundingClientRect();
      const origin = arena.getBoundingClientRect();
      world.scale.set(pixel);
      world.position.set(
        box.left - origin.left,
        box.top - origin.top + 5 * pixel,
      );
      app.render();
    },
    destroy() {
      timeline?.kill();
      for (const matchPlayer of MATCH_PLAYERS)
        players[matchPlayer].recolor.destroy();
      app.destroy(
        { removeView: true, releaseGlobalResources: true },
        { children: true },
      );
    },
  };
}

export type FightView = Awaited<ReturnType<typeof createFightView>>;

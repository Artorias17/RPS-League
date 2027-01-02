// Everything the timeline moves: the PixiJS objects and the arena's elements.
import { MultiColorReplaceFilter } from "pixi-filters";
import { Container, Graphics, Sprite } from "pixi.js";
import { CONFETTI } from "~/constants/arena";
import { MATCH_PLAYERS, Result, type MatchPlayer } from "~/constants/result";
import { lookOf } from "./sprites";

function createPlayer(matchPlayer: MatchPlayer) {
  const player = new Container({ zIndex: 2 });
  const body = new Sprite();
  const stars = new Sprite({ x: 5, y: 4 });
  player.addChild(body, stars);
  if (matchPlayer === Result.PlayerB) player.scale.x = -1; // mirrored, to face left

  // Swaps the art's colours for the player's own. Up to 4 each of skin, hair,
  // jacket and headband
  const recolor = new MultiColorReplaceFilter({
    replacements: [],
    maxColors: 16,
    tolerance: 0.01,
  });
  recolor.resolution = "inherit"; // or it blurs on sharp screens
  body.filters = [recolor];

  /** Whose look is on now */
  const wearing = { name: "", hairstyle: "" };
  function wear(name: string) {
    if (name === wearing.name) return;
    const { hairstyle, recolors } = lookOf(name);
    recolor.replacements = recolors;
    Object.assign(wearing, { name, hairstyle });
  }

  /** Which sheet and frame the body shows */
  const state = { sheet: "count", frame: 0 };
  return { player, body, stars, recolor, wearing, wear, state };
}

function createItem() {
  const item = new Container();
  const sprite = new Sprite({ anchor: 0.5 });
  item.addChild(sprite);
  return { item, sprite, state: { frame: 0 } };
}

export function createActors(arena: HTMLElement) {
  const find = (name: string) =>
    arena.querySelector<HTMLElement>(`[data-el=${name}]`)!;

  const players = {
    [Result.PlayerA]: createPlayer(Result.PlayerA),
    [Result.PlayerB]: createPlayer(Result.PlayerB),
  };
  const items = {
    [Result.PlayerA]: createItem(),
    [Result.PlayerB]: createItem(),
  };
  const poof = {
    sprite: new Sprite({ anchor: 0.5, y: 26, zIndex: 4 }),
    state: { frame: 0 },
  };
  const confetti = CONFETTI.map(({ size, color }) =>
    new Graphics().rect(-size / 2, -size / 2, size, size).fill(color),
  );

  // Everything inside the stage is placed in art pixels. The shaker is what
  // the gust rattles
  const shaker = new Container({ sortableChildren: true });
  for (const matchPlayer of MATCH_PLAYERS) {
    shaker.addChild(players[matchPlayer].player, items[matchPlayer].item);
  }
  shaker.addChild(poof.sprite);
  const world = new Container();
  world.addChild(shaker);

  return {
    arena,
    stage: find("stage"),
    headline: find("headline"),
    playerBHalf: find("playerBHalf"),
    players,
    items,
    poof,
    confetti,
    shaker,
    world,
  };
}

export type Actors = ReturnType<typeof createActors>;

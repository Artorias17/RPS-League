// The fight's pixel art, drawn in Pixelwright ("RPS League") and exported with its
// PixiJS preset. To update it, export again and replace the files in
// assets/sprites. This file adds which hairstyle and colours a player gets.
import {
  Assets,
  Spritesheet,
  TextureSource,
  type SpritesheetData,
  type Texture,
} from "pixi.js";
import { store } from "~/store";
import type { Look } from "~/store/types";
import { addLook } from "~/store/uiSlice";
import { FEATURE_COLOR_CHOICES, HAIRSTYLES } from "~/constants/looks";

// Keeps the pixel art sharp when scaled up
TextureSource.defaultOptions.scaleMode = "nearest";

const data = import.meta.glob<SpritesheetData>("../assets/sprites/*.json", {
  eager: true,
  import: "default",
});
const imageUrls = import.meta.glob<string>("../assets/sprites/*.png", {
  eager: true,
  query: "?url",
  import: "default",
});

const sheets: Record<string, Spritesheet> = {};

/** Call before asking for frames. */
export async function loadSprites() {
  await Promise.all(
    Object.entries(data).map(async ([path, json]) => {
      const name = path.split("/").pop()!.replace(".json", "");
      if (sheets[name]) return;
      const url = imageUrls[path.replace(".json", ".png")];
      const sheet = new Spritesheet(await Assets.load<Texture>(url), json);
      await sheet.parse();
      sheets[name] = sheet;
    }),
  );
}

// The animations that aren't a player's, as [file, name in the export]
const OTHER_SHEETS: Record<string, [string, string]> = {
  hand: ["hand-items", "Hand items"],
  poof: ["poof", "Poof"],
  stars: ["stars", "Stars"],
};

/** The textures of an animation, in order. Players also come by hairstyle. */
export function framesOf(animation: string, hairstyle = "") {
  const [file, name] = OTHER_SHEETS[animation] ?? [
    hairstyle ? `fighter-${hairstyle}` : "fighter",
    animation,
  ];
  return sheets[file].animations[name];
}

const pick = <T>(choices: T[]) =>
  choices[Math.floor(Math.random() * choices.length)];

function randomLook(): Look {
  return {
    hairstyle: pick(HAIRSTYLES),
    recolors: Object.values(FEATURE_COLOR_CHOICES).flatMap((choices) => {
      const [drawn] = choices;
      return pick(choices).map((to, i): [string, string] => [
        `#${drawn[i]}`,
        `#${to}`,
      ]);
    }),
  };
}

/** A player keeps the look they first got, until the page is reloaded */
export function lookOf(name: string) {
  const known = store.getState().ui.looks[name];
  if (known) return known;

  const look = randomLook();
  store.dispatch(addLook({ name, look }));
  return look;
}

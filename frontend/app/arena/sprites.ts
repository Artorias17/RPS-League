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
    "fighter" + hairstyle,
    animation,
  ];
  return sheets[file].animations[name];
}

// One export per hairstyle; "" is the spiky one
const HAIRSTYLES = ["", "-long", "-curly", "-bun", "-bob"];
const HAIRSTYLE_DIVISOR = 1201;

/**
 * What a player's name can recolour: the colours the art uses for a feature, and
 * what they can become. null keeps them. `divisor` makes each feature use a
 * different part of the name's hash.
 */
const FEATURES = [
  {
    // skin
    colors: ["8a4a4a", "b87650", "e0a47a", "f6cda6"],
    divisor: 1,
    choices: [
      null,
      ["8f5a50", "d79b74", "f6cda6", "ffe6cc"],
      ["6d3b2a", "9a5f38", "c68657", "e0a878"],
      ["4f2c22", "734429", "9a6240", "bd8258"],
      ["33201f", "4f2c1c", "6f432c", "8f5f42"],
    ],
  },
  {
    // hair
    colors: ["2c1b2e", "4f2f33", "7a4a38", "a86f48"],
    divisor: 7,
    choices: [
      null,
      ["15121f", "24202f", "3a3448", "5a5270"],
      ["7a4a14", "ad7a24", "d9a441", "f2cf78"],
      ["5a1a30", "8a2843", "b8405e", "dd6f86"],
      ["1e2044", "34365a", "4c5f93", "7f93c4"],
    ],
  },
  {
    // jacket
    colors: ["0b4f58", "0e7566", "19a38c", "5fd0ae"],
    divisor: 53,
    choices: [
      null,
      ["6b1730", "a3212f", "d93a4a", "ff7d7d"],
      ["18255f", "223b9c", "3557d6", "7f9bff"],
      ["24551f", "3f8530", "5fb548", "9be07f"],
      ["3f1a5f", "5e2a8c", "8a46c2", "bd86ea"],
    ],
  },
  {
    // headband
    colors: ["a85a1e", "e39a1c", "ffd02e", "fff0a0"],
    divisor: 307,
    choices: [
      null,
      ["8a2030", "c8303f", "f0505a", "ffa0a0"],
      ["6f7aa6", "a9b3d6", "f4f4ff", "ffffff"],
      ["1f4f8a", "2f7fc8", "5fbcff", "b8e4ff"],
    ],
  },
];

/** FNV-1a with extra mixing: the same name always gives the same number. */
function hash(name: string) {
  let h = 2166136261;
  for (const char of name) h = Math.imul(h ^ char.charCodeAt(0), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  return h >>> 0;
}

const pick = <T>(choices: T[], name: string, divisor: number) =>
  choices[Math.floor(hash(name) / divisor) % choices.length];

/** What a player's name picks. The same name always gets the same look. */
export function lookOf(name: string) {
  return {
    hairstyle: pick(HAIRSTYLES, name, HAIRSTYLE_DIVISOR),
    /** Pairs of [colour in the art, colour to draw instead] */
    recolors: FEATURES.flatMap(({ colors, choices, divisor }) => {
      const chosen = pick(choices, name, divisor);
      return chosen
        ? chosen.map((to, i): [string, string] => [`#${colors[i]}`, `#${to}`])
        : [];
    }),
  };
}

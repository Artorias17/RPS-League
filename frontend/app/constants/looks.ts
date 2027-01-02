// One export per hairstyle; "" is the spiky one
export const HAIRSTYLES = ["", "long", "curly", "bun", "bob"];

/**
 * Four shades, dark to light, for each part of a player that can be recoloured.
 * The first set is what the art is drawn in.
 */
export const FEATURE_COLOR_CHOICES = {
  skin: [
    ["8a4a4a", "b87650", "e0a47a", "f6cda6"],
    ["8f5a50", "d79b74", "f6cda6", "ffe6cc"],
    ["6d3b2a", "9a5f38", "c68657", "e0a878"],
    ["4f2c22", "734429", "9a6240", "bd8258"],
    ["33201f", "4f2c1c", "6f432c", "8f5f42"],
  ],
  hair: [
    ["2c1b2e", "4f2f33", "7a4a38", "a86f48"],
    ["15121f", "24202f", "3a3448", "5a5270"],
    ["7a4a14", "ad7a24", "d9a441", "f2cf78"],
    ["5a1a30", "8a2843", "b8405e", "dd6f86"],
    ["1e2044", "34365a", "4c5f93", "7f93c4"],
  ],
  jacket: [
    ["0b4f58", "0e7566", "19a38c", "5fd0ae"],
    ["6b1730", "a3212f", "d93a4a", "ff7d7d"],
    ["18255f", "223b9c", "3557d6", "7f9bff"],
    ["24551f", "3f8530", "5fb548", "9be07f"],
    ["3f1a5f", "5e2a8c", "8a46c2", "bd86ea"],
  ],
  headband: [
    ["a85a1e", "e39a1c", "ffd02e", "fff0a0"],
    ["8a2030", "c8303f", "f0505a", "ffa0a0"],
    ["6f7aa6", "a9b3d6", "f4f4ff", "ffffff"],
    ["1f4f8a", "2f7fc8", "5fbcff", "b8e4ff"],
  ],
};

import PixelMoveAsset from "~/components/pixelMoveAsset";
import type { Move } from "~/constants/moves";

/** The hopping move beside a page title. */
export default function Mascot({ move }: { move: Move }) {
  return (
    <PixelMoveAsset
      move={move}
      sx={{
        alignSelf: "center",
        flex: "none",
        width: 128,
        "@media (min-width: 900px)": { width: 192 },
        transformOrigin: "50% 100%",
        animation: "hop 3.2s ease-in-out infinite",
      }}
    />
  );
}

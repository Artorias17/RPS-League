import PixelMoveAsset from "~/components/pixelMoveAsset";
import type { Move } from "~/constants/moves";

/** The hopping move beside a page title. */
export default function Mascot({ move }: { move: Move }) {
  return (
    <PixelMoveAsset
      move={move}
      className="w-32 flex-none origin-bottom animate-hop self-center lg:w-48"
    />
  );
}

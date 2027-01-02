import { hop } from "~/constants/animations";
import PixelMoveAsset from "~/components/pixelMoveAsset";
import type { Move } from "~/constants/moves";

export default function Mascot({ move }: { move: Move }) {
  return (
    <PixelMoveAsset
      move={move}
      className="w-32 flex-none origin-bottom self-center lg:w-48"
      animation={hop()}
    />
  );
}

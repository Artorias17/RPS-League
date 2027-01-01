import { useEffect, useRef } from "react";
import { sprites } from "~/arena/sprites.js";
import { moveFrames, type Move, type Mood } from "~/constants/moves";

/** The pixel-art rock, paper or scissors. Decorative: name the move in text. */
export default function PixelMoveAsset({
  move,
  mood = "idle",
  className,
  style,
}: {
  move: Move;
  mood?: Mood;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    sprites.draw(ref.current!, "items", moveFrames[move][mood]);
  }, [move, mood]);

  return (
    <div className={className} style={style}>
      <canvas
        ref={ref}
        width={32}
        height={32}
        aria-hidden
        className="block aspect-square w-full [image-rendering:pixelated]"
      />
    </div>
  );
}

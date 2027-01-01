import { Box, type BoxProps } from "@mui/material";
import { useEffect, useRef } from "react";
import { sprites } from "~/arena/sprites.js";
import { moveFrames, type Move, type Mood } from "~/constants/moves";

/** The pixel-art rock, paper or scissors. Decorative: name the move in text. */
export default function PixelMoveAsset({
  move,
  mood = "idle",
  ...props
}: { move: Move; mood?: Mood } & BoxProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    sprites.draw(ref.current!, "items", moveFrames[move][mood]);
  }, [move, mood]);

  return (
    <Box {...props}>
      {/* A plain canvas: Box would read width and height as styles */}
      <canvas
        ref={ref}
        width={32}
        height={32}
        aria-hidden
        style={{
          display: "block",
          width: "100%",
          aspectRatio: "1",
          imageRendering: "pixelated",
        }}
      />
    </Box>
  );
}

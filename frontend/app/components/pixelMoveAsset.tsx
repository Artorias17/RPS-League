import MotionBox from "~/components/motionBox";
import type { MotionProps } from "motion/react";
import sheet from "~/assets/sprites/items.json";
import image from "~/assets/sprites/items.png?url";
import { moveFrames, type Move, type Mood } from "~/constants/moves";

/** The pixel-art rock, paper or scissors. Decorative: also name the move in text. */
export default function PixelMoveAsset({
  move,
  mood = "idle",
  className,
  style,
  animation,
}: {
  move: Move;
  mood?: Mood;
  className?: string;
  style?: React.CSSProperties;
  animation?: MotionProps;
}) {
  const key = sheet.animations.Items[moveFrames[move][mood]];
  // Its place in the PNG, and in the 32 by 32 picture (empty edges are cut off)
  const { frame, spriteSourceSize, sourceSize } =
    sheet.frames[key as keyof typeof sheet.frames];

  return (
    <MotionBox className={className} style={style} {...animation}>
      <svg
        viewBox={`0 0 ${sourceSize.w} ${sourceSize.h}`}
        aria-hidden
        className="block w-full [image-rendering:pixelated]">
        {/* The inner svg is a window onto one frame of the PNG */}
        <svg
          x={spriteSourceSize.x}
          y={spriteSourceSize.y}
          width={frame.w}
          height={frame.h}
          viewBox={`${frame.x} ${frame.y} ${frame.w} ${frame.h}`}>
          <image
            href={image}
            width={sheet.meta.size.w}
            height={sheet.meta.size.h}
          />
        </svg>
      </svg>
    </MotionBox>
  );
}

import { Box } from "@mui/material";
import { hidden, pixel } from "~/constants/arena";

/** One player's canvas and dizzy stars. The right one is mirrored. */
export default function Fighter({ side }: { side: "L" | "R" }) {
  return (
    <Box
      data-el={`ref${side}`}
      sx={{
        position: "absolute",
        [side === "L" ? "left" : "right"]: 0,
        bottom: 0,
        zIndex: 2,
        width: pixel(64),
        height: pixel(56),
      }}
    >
      <Box
        sx={{
          position: "relative",
          width: "100%",
          height: "100%",
          transform: side === "R" ? "scaleX(-1)" : "none",
        }}
      >
        <canvas data-el={`body${side}`} width={64} height={56} />
        <Box
          data-el={`stars${side}`}
          sx={{
            ...hidden,
            left: pixel(5),
            top: pixel(4),
            width: pixel(40),
            height: pixel(16),
          }}
        >
          <canvas width={40} height={16} />
        </Box>
      </Box>
    </Box>
  );
}

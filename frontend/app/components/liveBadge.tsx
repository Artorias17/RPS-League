import { useReducedMotion } from "motion/react";
import MotionBox from "~/components/motionBox";
import { Box } from "@mui/material";
export default function LiveBadge() {
  const reducedMotion = useReducedMotion();
  return (
    <Box className="inline-flex min-h-11 items-center gap-3 rounded-full bg-white pr-5 pl-4 text-lg font-extrabold text-ink">
      <MotionBox
        className="size-3.5 rounded-full bg-live"
        animate={{
          boxShadow: [
            "0 0 0 0px rgb(224 36 94 / 0.6)",
            "0 0 0 10px rgb(224 36 94 / 0)",
            "0 0 0 10px rgb(224 36 94 / 0)",
          ],
        }}
        // MotionConfig only stops movement, so this checks the setting itself
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: 1.3, times: [0, 0.8, 1], repeat: Infinity }
        }
      />
      Live
    </Box>
  );
}

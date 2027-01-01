import { Box, Typography } from "@mui/material";
import { moves } from "~/constants/moves";
import { colors } from "~/constants/theme";
import PixelMoveAsset from "./pixelMoveAsset";

/** Shown on Latest until the first match arrives. */
export default function Waiting({ lost }: { lost: boolean }) {
  return (
    <Box sx={{ background: colors.violet, color: colors.white }}>
      <Box
        sx={{
          minHeight: 590,
          p: "48px clamp(16px, 4vw, 40px)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "44px",
          textAlign: "center",
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: "clamp(12px, 4vw, 48px)",
            width: "min(100%, 640px)",
          }}
        >
          {moves.map((move, i) => (
            <PixelMoveAsset
              key={move}
              move={move}
              sx={{
                animation: `bob 1.1s ease-in-out ${i * 0.2}s infinite`,
              }}
            />
          ))}
        </Box>
        <Box role="status">
          <Typography variant="h1">Warming up</Typography>
          <Typography sx={{ mt: "14px", fontSize: 19 }}>
            {lost
              ? "Can't reach the live feed. Trying again…"
              : "New matches play here as soon as they finish."}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

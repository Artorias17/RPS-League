import { Box, Stack, Typography } from "@mui/material";
import PixelMoveAsset from "~/components/pixelMoveAsset";
import { moveLabel, moves } from "~/constants/moves";
import { moveColors, colors } from "~/constants/theme";
import { throwCount } from "~/constants/throwCount";
import type { PlayerStats } from "~/store/types";

/** How often each move was thrown, as three columns. */
export default function FavouriteThrows({ stats }: { stats: PlayerStats }) {
  const most = Math.max(1, ...moves.map((x) => throwCount(stats, x)));

  return (
    <Box
      component="section"
      sx={{
        flex: "1 1 300px",
        minWidth: 0,
        p: "28px 28px 0",
        borderRadius: "28px",
        background: colors.white,
        overflow: "hidden",
      }}
    >
      <Typography variant="h2" sx={{ fontSize: 28 }}>
        Favourite throws
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: "12px",
        }}
      >
        {moves.map((move) => (
          <Stack
            key={move}
            sx={{
              justifyContent: "flex-end",
              alignItems: "center",
              minWidth: 0,
              height: 250,
            }}
          >
            <PixelMoveAsset move={move} sx={{ width: 64 }} />
            <Box
              aria-label={`${moveLabel(move)}: ${throwCount(stats, move)}`}
              role="img"
              sx={{
                width: "100%",
                height: 44 + (throwCount(stats, move) / most) * 100,
                mt: "4px",
                pt: "10px",
                borderRadius: "16px 16px 0 0",
                background: moveColors[move].full,
                textAlign: "center",
                fontSize: 24,
                fontWeight: 800,
                lineHeight: 1,
                transition: "height .7s cubic-bezier(.3,1.6,.5,1)",
              }}
            >
              {throwCount(stats, move)}
            </Box>
          </Stack>
        ))}
      </Box>
    </Box>
  );
}

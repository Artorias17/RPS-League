import { Box, Stack, Typography } from "@mui/material";
import PixelMoveAsset from "~/components/pixelMoveAsset";
import { calculateWinRate } from "~/constants/calculateWinRate";
import { PODIUM } from "~/constants/podium";
import { colors } from "~/constants/theme";
import type { Player } from "~/store/types";

/** The top three, standing on their steps. */
export default function Podium({ players }: { players: Player[] }) {
  return (
    <Box
      sx={{
        flex: "1 1 280px",
        minWidth: 0,
        maxWidth: 620,
        // Stand the steps on the bottom edge of the Hero, through its padding
        alignSelf: "stretch",
        mb: "-44px",
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
        alignItems: "end",
        gap: "10px",
      }}
    >
      {PODIUM.map(({ place, move, mood, height, delay }) => {
        const player = players[place];
        // An empty step keeps the others in position
        if (!player) return <Box key={place} />;
        return (
          <Stack
            key={`${place}-${player.name}`}
            sx={{
              alignItems: "center",
              minWidth: 0,
              animation: `rise .7s cubic-bezier(.3,1.5,.5,1) ${delay}s backwards`,
            }}
          >
            <PixelMoveAsset
              move={move}
              mood={mood}
              sx={{
                width: "62%",
                transformOrigin: "50% 100%",
                animation: `hop ${3.4 + delay}s ease-in-out infinite`,
              }}
            />
            <Box
              sx={{
                width: "100%",
                minHeight: height,
                mt: "-4px",
                p: "14px 8px",
                borderRadius: "20px 20px 0 0",
                background: colors.violet,
                color: colors.white,
                textAlign: "center",
                overflowWrap: "anywhere",
              }}
            >
              <Typography
                variant="h2"
                component="p"
                sx={{ fontSize: "clamp(34px, 5vw, 56px)", lineHeight: 1 }}
              >
                {player.rank}
              </Typography>
              <Typography
                sx={{
                  mt: "6px",
                  fontSize: "clamp(14px, 1.9vw, 20px)",
                  fontWeight: 800,
                  lineHeight: 1.15,
                }}
              >
                {player.name}
              </Typography>
              <Typography sx={{ mt: "4px", fontSize: 15, lineHeight: 1.3 }}>
                {player.wins} wins,{" "}
                {calculateWinRate(player.wins, player.matches)}%
              </Typography>
            </Box>
          </Stack>
        );
      })}
    </Box>
  );
}

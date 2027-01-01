import { Box } from "@mui/material";
import { Result } from "~/constants/result";
import type { GameResult } from "~/store/types";

/** Hidden on screen. A screen reader reads it out each time the match changes. */
export default function ResultAnnouncement({ match }: { match?: GameResult }) {
  return (
    <Box
      aria-live="polite"
      sx={{
        position: "absolute",
        width: 1,
        height: 1,
        overflow: "hidden",
        clipPath: "inset(50%)",
      }}
    >
      {match &&
        `${match.playerAName} threw ${match.playerAMove.toLowerCase()}, ${match.playerBName} threw ${match.playerBMove.toLowerCase()}. ${
          match.result === Result.Draw
            ? "Draw."
            : `${match.result === Result.PlayerA ? match.playerAName : match.playerBName} wins.`
        }`}
    </Box>
  );
}

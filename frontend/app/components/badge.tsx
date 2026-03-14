import { Chip, type ChipProps } from "@mui/material";
import type { Move } from "~/constants/moves";

const MOVE_EMOJI: Record<string, string> = {
  ROCK: "🪨",
  PAPER: "📄",
  SCISSORS: "✂️",
};

const MOVE_COLOR: Record<string, string> = {
  ROCK: "#e07b39",
  PAPER: "#5ba4e5",
  SCISSORS: "#e05b8a",
};

interface MoveBadgeProps extends Omit<ChipProps, "label"> {
  throw: Move;
}

export function MoveBadge({ throw: t, ...props }: MoveBadgeProps) {
  const color = MOVE_COLOR[t];
  const emoji = MOVE_EMOJI[t];

  return (
    <Chip
      label={`${emoji} ${t}`}
      size="medium"
      variant="outlined"
      {...props}
      sx={{
        backgroundColor: `${color}22`,
        borderColor: `${color}55`,
        color: color,
        borderRadius: "8px",
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.05em",
        fontSize: 12,
        "& .MuiChip-label": {
          px: 1,
          display: "flex",
          gap: 0.5,
        },
      }}
    />
  );
}

export function WinnerBadge({ sx, ...props }: ChipProps) {
  return (
    <Chip
      {...props}
      label={`🏆 Winner`}
      size="medium"
      variant="outlined"
      color="success"
      sx={[
        {
          borderRadius: "8px",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          fontSize: 12,
          "& .MuiChip-label": {
            px: 1,
            display: "flex",
            gap: 0.5,
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
}

import { Chip, type ChipProps } from "@mui/material";
import { moveIcon, type Move } from "~/constants/moves";

const moveColor: Record<string, string> = {
  ROCK: "#e07b39",
  PAPER: "#5ba4e5",
  SCISSORS: "#e05b8a",
};

interface MoveBadgeProps extends Omit<ChipProps, "label"> {
  throw: Move;
}

export function MoveBadge({ throw: t, ...props }: MoveBadgeProps) {
  const color = moveColor[t];
  const emoji = moveIcon[t];

  return (
    <Chip
      label={`${emoji} ${t}`}
      size="medium"
      variant="outlined"
      {...props}
      sx={{
        backgroundColor: `${moveColor[t]}10`,
        borderColor: `${moveColor[t]}aa`,
        color: moveColor[t],
        borderRadius: 1,
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.05em",
        fontSize: 12,
        "& .MuiChip-label": {
          px: 1,
          display: "flex",
          gap: 0.5,
        },
        ...props.sx,
      }}
    />
  );
}

export function WinnerBadge({
  sx,
  winnerName,
  ...props
}: Omit<ChipProps, "label"> & { winnerName?: string }) {
  return (
    <Chip
      {...props}
      label={`🏆 Winner${winnerName ? ": " + winnerName : ""}`}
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

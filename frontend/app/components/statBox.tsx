import { Typography, Box, type BoxProps } from "@mui/material";

interface StatBoxProps extends BoxProps {
  stat: number;
  statName: string;
  statFontSize?: number | string;
  statFontColor?: string;
  statNameFontSize?: number | string;
  statNameFontColor?: string;
}

export function StatBox({
  stat,
  statName,
  statFontSize,
  statFontColor,
  statNameFontSize,
  statNameFontColor,
}: StatBoxProps) {
  return (
    <Box textAlign="center">
      <Typography
        sx={{
          fontSize: statFontSize ?? 16,
          fontWeight: 800,
          color: statFontColor || "primary.main",
        }}>
        {stat}
      </Typography>
      <Typography
        variant="caption"
        component="p"
        sx={{
          fontSize: statNameFontSize || 10,
          color: statNameFontColor || "text.secondary",
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          mt: 0.25,
        }}>
        {statName}
      </Typography>
    </Box>
  );
}

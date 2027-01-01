import { Box } from "@mui/material";
import { colors } from "~/constants/theme";

/** Shown while the stream is connected. */
export default function LiveBadge() {
  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: "12px",
        minHeight: 44,
        padding: "0 20px 0 16px",
        borderRadius: 999,
        background: colors.white,
        color: colors.ink,
        fontSize: 17,
        fontWeight: 800,
      }}
    >
      <Box
        component="span"
        sx={{
          width: 14,
          height: 14,
          borderRadius: "50%",
          background: colors.live,
          animation: "livedot 1.3s ease-out infinite",
        }}
      />
      Live
    </Box>
  );
}

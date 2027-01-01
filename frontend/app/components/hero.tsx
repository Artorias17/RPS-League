import { Box, Typography } from "@mui/material";
import type React from "react";

/** The coloured band at the top of a page: title and controls, with something beside them. */
export default function Hero({
  title,
  color,
  side,
  children,
}: {
  title: string;
  color: string;
  side?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <Box sx={{ overflow: "hidden", background: color }}>
      <Box
        sx={{
          maxWidth: 1280,
          mx: "auto",
          p: "44px clamp(16px, 4vw, 40px)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "28px",
        }}
      >
        <Box sx={{ flex: "1 1 280px", minWidth: 0 }}>
          <Typography
            key={title}
            variant="h1"
            sx={{
              overflowWrap: "anywhere",
              transformOrigin: "0 50%",
              animation: "pop .4s cubic-bezier(.3,1.9,.5,1)",
            }}
          >
            {title}
          </Typography>
          <Box sx={{ mt: "24px" }}>{children}</Box>
        </Box>
        {side}
      </Box>
    </Box>
  );
}

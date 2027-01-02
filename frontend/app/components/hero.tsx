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
    <Box className="overflow-hidden" style={{ background: color }}>
      <Box className="mx-auto flex max-w-7xl flex-wrap items-start justify-between gap-7 px-4 sm:px-8 lg:px-10 py-11">
        <Box className="min-w-0 grow basis-70">
          <Typography
            key={title}
            variant="h1"
            className="origin-left animate-pop wrap-anywhere"
          >
            {title}
          </Typography>
          <Box className="mt-6">{children}</Box>
        </Box>
        {side}
      </Box>
    </Box>
  );
}

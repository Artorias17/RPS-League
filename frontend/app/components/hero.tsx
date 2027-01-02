import MotionBox from "~/components/motionBox";
import { pop } from "~/constants/animations";
import { Box, Typography } from "@mui/material";
import type React from "react";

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
      <Box className="mx-auto flex max-w-7xl flex-wrap items-start justify-between gap-7 px-4 py-11 sm:px-8 lg:px-10">
        <Box className="min-w-0 grow basis-70">
          <MotionBox key={title} className="origin-left" {...pop}>
            <Typography variant="h1" className="wrap-anywhere">
              {title}
            </Typography>
          </MotionBox>
          <Box className="mt-6">{children}</Box>
        </Box>
        {side}
      </Box>
    </Box>
  );
}

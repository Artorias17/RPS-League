import { Box, Typography, type BoxProps } from "@mui/material";
import type React from "react";

interface SectionHeaderProps extends BoxProps {
  title: string;
  subtitle?: string;
}

export default function SectionHeader({
  title,
  subtitle,
  sx,
  ...props
}: SectionHeaderProps) {
  return (
    <Box
      sx={[
        {
          mb: 3,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...props}>
      <Typography
        variant="h2"
        sx={{
          fontSize: 22,
          fontWeight: 900,
          letterSpacing: "-0.02em",
          color: "text.primary",
          m: 0,
        }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography
          sx={{
            mt: 0.5,
            fontSize: 13,
            color: "text.secondary",
          }}>
          {subtitle}
        </Typography>
      )}
    </Box>
  );
}

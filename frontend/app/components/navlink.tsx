import { Box } from "@mui/material";
import type React from "react";
import { NavLink } from "react-router";
import { colors } from "~/constants/theme";

export default function NavItem({
  to,
  children,
}: {
  to: string;
  children: React.ReactNode;
}) {
  return (
    <Box
      component={NavLink}
      to={to}
      sx={{
        padding: "12px clamp(10px, 1.5vw, 18px)",
        borderRadius: 999,
        color: colors.ink,
        textDecoration: "none",
        whiteSpace: "nowrap",
        "&:hover": { color: colors.violet },
        // NavLink marks the current page with aria-current
        "&[aria-current=page]": {
          background: colors.ink,
          color: colors.white,
        },
      }}
    >
      {children}
    </Box>
  );
}

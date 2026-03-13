import { Link, type LinkProps } from "@mui/material";
import type React from "react";
import { NavLink } from "react-router";

export default function NavItem({
  to,
  children,
  isActiveOverride,
  ...props
}: {
  to: string;
  children: React.ReactNode;
  isActiveOverride?: boolean;
} & LinkProps) {
  return (
    <NavLink to={to}>
      {({ isActive }) => (
        <Link
          component="span"
          sx={{
            display: "inline-flex",
            alignItems: "center",
            borderBottom: "2px solid",
            borderBottomColor:
              (isActiveOverride ?? isActive) ? "primary.main" : "transparent",
            color:
              (isActiveOverride ?? isActive)
                ? "text.primary"
                : "text.secondary",
            py: 1.25,
            px: 1.5,
            whiteSpace: "nowrap",
            textDecoration: "none",
            transition: "color 250ms ease-in-out, border-color 150ms ease",
            cursor: "pointer",
          }}
          {...props}>
          {children}
        </Link>
      )}
    </NavLink>
  );
}

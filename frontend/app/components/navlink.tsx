import { Link, type LinkProps } from "@mui/material";
import type React from "react";
import { NavLink } from "react-router";

export default function NavItem({
  to,
  children,
  ...props
}: {
  to: string;
  children: React.ReactNode;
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
            borderBottomColor: isActive ? "primary.main" : "transparent",
            color: isActive ? "text.primary" : "text.secondary",
            py: 1.25,
            px: 1.5,
            whiteSpace: "nowrap",
            textDecoration: "none",
            transition: "color 250ms ease-in-out, border-color 150ms ease",
            cursor: "pointer",
            fontWeight: 700,
            fontSize: 12,
          }}
          {...props}>
          {children}
        </Link>
      )}
    </NavLink>
  );
}

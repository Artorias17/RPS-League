import type React from "react";
import { NavLink } from "react-router";

export default function NavItem({
  to,
  children,
}: {
  to: string;
  children: React.ReactNode;
}) {
  return (
    // NavLink marks the current page with aria-current
    <NavLink
      to={to}
      className="rounded-full px-2.5 lg:px-4 py-3 whitespace-nowrap text-ink no-underline hover:text-violet aria-[current=page]:bg-ink aria-[current=page]:text-white"
    >
      {children}
    </NavLink>
  );
}

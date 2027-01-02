import { Typography } from "@mui/material";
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
    <div className="overflow-hidden" style={{ background: color }}>
      <div className="mx-auto flex max-w-7xl flex-wrap items-start justify-between gap-7 px-4 sm:px-8 lg:px-10 py-11">
        <div className="min-w-0 grow basis-70">
          <Typography
            key={title}
            variant="h1"
            className="origin-left animate-pop wrap-anywhere"
          >
            {title}
          </Typography>
          <div className="mt-6">{children}</div>
        </div>
        {side}
      </div>
    </div>
  );
}

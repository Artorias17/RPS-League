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
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-start justify-between gap-7 px-[clamp(16px,4vw,40px)] py-11">
        <div className="min-w-0 flex-[1_1_280px]">
          <Typography
            key={title}
            variant="h1"
            className="origin-[0_50%] animate-[pop_.4s_cubic-bezier(.3,1.9,.5,1)] wrap-anywhere"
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

import { Typography } from "@mui/material";
import dayjs from "dayjs";

export default function Footer({ className }: { className?: string }) {
  return (
    <footer className={className}>
      <Typography className="text-center text-[14px]">
        © {dayjs.tz().year()} Abhishek Roy. All rights reserved.
      </Typography>
    </footer>
  );
}

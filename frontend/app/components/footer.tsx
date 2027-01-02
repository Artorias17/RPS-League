import { Box, Typography } from "@mui/material";
import dayjs from "dayjs";

export default function Footer({ className }: { className?: string }) {
  return (
    <Box component="footer" className={className}>
      <Typography className="text-center text-sm">
        © {dayjs.tz().year()} Abhishek Roy. All rights reserved.
      </Typography>
    </Box>
  );
}

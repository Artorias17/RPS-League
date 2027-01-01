import { Box, Typography, type BoxProps } from "@mui/material";
import dayjs from "dayjs";

export default function Footer({ ...props }: BoxProps) {
  return (
    <Box component="footer" {...props}>
      <Typography
        sx={{
          fontSize: 14,
          textAlign: "center",
        }}
      >
        © {dayjs.tz().year()} Abhishek Roy. All rights reserved.
      </Typography>
    </Box>
  );
}

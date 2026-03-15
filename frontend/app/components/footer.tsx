import { Box, Typography, type BoxProps } from "@mui/material";
import dayjs from "dayjs";

export default function Footer({ ...props }: BoxProps) {
  return (
    <Box {...props}>
      <Typography color="text.secondary" fontSize={12} textAlign="center">
        © {dayjs.tz().year()} Abhishek Roy. All Rights Reserved.
      </Typography>
    </Box>
  );
}

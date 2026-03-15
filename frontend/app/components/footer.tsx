import { Box, Typography, type BoxProps } from "@mui/material";

export default function Footer({ ...props }: BoxProps) {
  return (
    <Box {...props}>
      <Typography color="text.secondary" fontSize={12} textAlign="center">
        © {new Date().getFullYear()} Abhishek Roy. All Rights Reserved.
      </Typography>
    </Box>
  );
}

import { Box, type BoxProps } from "@mui/material";

/** The centred column under a page's top band. */
export default function PageBody({ children, ...props }: BoxProps) {
  return (
    <Box {...props}>
      <Box
        sx={{
          maxWidth: 1040,
          mx: "auto",
          p: "36px clamp(12px, 4vw, 40px) 32px",
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

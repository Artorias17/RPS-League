import { Box } from "@mui/material";
/** The centred column under a page's top band. */
export default function PageBody({ children }: { children: React.ReactNode }) {
  return (
    <Box className="mx-auto max-w-5xl px-3 pt-9 pb-8 sm:px-8 lg:px-10">
      {children}
    </Box>
  );
}

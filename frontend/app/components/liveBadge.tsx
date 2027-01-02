import { Box } from "@mui/material";
/** Shown while the stream is connected. */
export default function LiveBadge() {
  return (
    <Box className="inline-flex min-h-11 items-center gap-3 rounded-full bg-white pr-5 pl-4 text-lg font-extrabold text-ink">
      <Box
        component="span"
        className="size-3.5 animate-livedot rounded-full bg-live"
      />
      Live
    </Box>
  );
}

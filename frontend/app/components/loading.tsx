import { Skeleton, Stack } from "@mui/material";

/** Grey blocks where the content is about to be: stat cards (Player), then rows. */
export default function Loading({
  rows = 5,
  height = 88,
  cards = false,
}: {
  rows?: number;
  height?: number;
  cards?: boolean;
}) {
  return (
    <Stack role="status" aria-label="Loading" sx={{ gap: "12px" }}>
      {cards && (
        <Stack
          direction="row"
          sx={{ flexWrap: "wrap", gap: "20px", mb: "28px" }}
        >
          {[0, 1].map((i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={360}
              sx={{ flex: "1 1 300px", borderRadius: "28px" }}
            />
          ))}
        </Stack>
      )}
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton
          key={i}
          variant="rounded"
          height={height}
          sx={{ borderRadius: "24px" }}
        />
      ))}
    </Stack>
  );
}

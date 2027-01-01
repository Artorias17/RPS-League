import { Box, Stack, type SxProps } from "@mui/material";

/** Colour swatches with their names. */
export default function Legend({
  items,
  sx,
}: {
  items: readonly { label: string; color: string }[];
  sx?: SxProps;
}) {
  return (
    <Stack
      direction="row"
      sx={[{ flexWrap: "wrap", fontWeight: 700 }, sx as object]}
    >
      {items.map((x) => (
        <Stack
          key={x.color}
          direction="row"
          sx={{ alignItems: "center", gap: "8px" }}
        >
          <Box
            sx={{
              width: 16,
              height: 16,
              borderRadius: "5px",
              background: x.color,
            }}
          />
          {x.label}
        </Stack>
      ))}
    </Stack>
  );
}

import { Box } from "@mui/material";
/** Colour swatches with their names. */
export default function Legend({
  items,
  className = "",
}: {
  items: readonly { label: string; color: string }[];
  className?: string;
}) {
  return (
    <Box className={`flex flex-wrap font-bold ${className}`}>
      {items.map((x) => (
        <Box key={x.color} className="flex items-center gap-2">
          <Box className="size-4 rounded-sm" style={{ background: x.color }} />
          {x.label}
        </Box>
      ))}
    </Box>
  );
}

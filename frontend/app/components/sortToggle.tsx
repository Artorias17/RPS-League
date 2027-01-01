import { Button, Stack } from "@mui/material";
import { SORTS } from "~/constants/leaderboard";
import { colors } from "~/constants/theme";

/** Switches the leaderboard between most wins and best win rate. */
export default function SortToggle({
  value,
  onChange,
}: {
  value: (typeof SORTS)[number]["value"];
  onChange: (value: (typeof SORTS)[number]["value"]) => void;
}) {
  return (
    <Stack
      direction="row"
      sx={{
        gap: "4px",
        p: "4px",
        borderRadius: 999,
        background: colors.white,
      }}
    >
      {SORTS.map((x) => (
        <Button
          key={x.value}
          variant={value === x.value ? "contained" : "text"}
          aria-pressed={value === x.value}
          sx={{ minHeight: 44, px: "20px", fontSize: 16 }}
          onClick={() => onChange(x.value)}
        >
          {x.label}
        </Button>
      ))}
    </Stack>
  );
}

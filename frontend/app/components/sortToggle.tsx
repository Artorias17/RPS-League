import { Button } from "@mui/material";
import { SORTS } from "~/constants/leaderboard";

/** Switches the leaderboard between most wins and best win rate. */
export default function SortToggle({
  value,
  onChange,
}: {
  value: (typeof SORTS)[number]["value"];
  onChange: (value: (typeof SORTS)[number]["value"]) => void;
}) {
  return (
    <div className="flex gap-1 rounded-full bg-white p-1">
      {SORTS.map((x) => (
        <Button
          key={x.value}
          variant={value === x.value ? "contained" : "text"}
          aria-pressed={value === x.value}
          className="min-h-11 px-5 text-[16px]"
          onClick={() => onChange(x.value)}
        >
          {x.label}
        </Button>
      ))}
    </div>
  );
}

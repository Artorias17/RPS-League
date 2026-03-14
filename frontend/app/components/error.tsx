import { Typography } from "@mui/material";

export default function Error() {
  return (
    <Typography color="error.main" sx={{ py: 4, textAlign: "center" }}>
      Failed to load leaderboard.
    </Typography>
  );
}

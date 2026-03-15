import {
  Stack,
  CircularProgress,
  Typography,
  type CircularProgressProps,
} from "@mui/material";

export default function Loading({
  message = "",
  ...props
}: { message?: string } & CircularProgressProps) {
  return (
    <Stack gap={3} direction="column" alignItems="center" py={8}>
      <CircularProgress color="primary" {...props} />
      {message && <Typography>{message}</Typography>}
    </Stack>
  );
}

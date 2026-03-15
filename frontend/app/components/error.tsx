import { Typography, type TypographyProps } from "@mui/material";

export default function Error({
  message,
  ...props
}: TypographyProps & { message: string }) {
  return (
    <Typography
      color="error.main"
      sx={{ py: 4, textAlign: "center" }}
      {...props}>
      {message}
    </Typography>
  );
}

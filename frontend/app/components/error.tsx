import { Typography, type TypographyProps } from "@mui/material";

export default function Error({
  message,
  ...props
}: TypographyProps & { message: string }) {
  return (
    <Typography
      role="alert"
      sx={{ py: 4, textAlign: "center", fontSize: 17, fontWeight: 700 }}
      {...props}
    >
      {message}
    </Typography>
  );
}

import { Typography, type TypographyProps } from "@mui/material";

export default function Error({
  message,
  ...props
}: TypographyProps & { message: string }) {
  return (
    <Typography
      role="alert"
      className="py-8 text-center text-lg font-bold"
      {...props}
    >
      {message}
    </Typography>
  );
}

import { Typography, type TypographyProps } from "@mui/material";

export default function Error({
  message,
  ...props
}: TypographyProps & { message: string }) {
  return (
    <Typography
      role="alert"
      className="py-8 text-center text-[17px] font-bold"
      {...props}
    >
      {message}
    </Typography>
  );
}

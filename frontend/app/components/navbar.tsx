import { Box, Stack, Typography, type StackProps } from "@mui/material";
import NavItem from "./navlink";
import { navigations } from "~/constants/navigation";
import { useGetMetaDataQuery } from "~/store/apiSlice";
import dayjs from "dayjs";
import { dateFormat, timeFormat } from "~/constants/dayjsFormats";

export default function Navbar({ sx, ...props }: StackProps) {
  const { data } = useGetMetaDataQuery();
  return (
    <Stack
      {...props}
      sx={[
        {
          borderBottom: "2px solid",
          borderColor: "divider",
          background: "linear-gradient(135deg, #0d1117 0%, #0a0d15 100%)",
          px: { xs: 2, md: 3 },
          pt: 3,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Stack direction="row" alignItems="center" spacing={1.25}>
          <Typography fontSize={28}>🪨📄✂️</Typography>
          <Box>
            <Typography
              variant="h1"
              sx={{ fontSize: { xs: 24, md: 28 }, color: "text.primary" }}>
              RPS LEAGUE
            </Typography>
            <Typography
              sx={{
                fontSize: 10,
                color: "primary.main",
                letterSpacing: "0.2em",
                textTransform: "uppercase",
              }}>
              Rock · Paper · Scissors
            </Typography>
          </Box>
        </Stack>
        <Stack alignItems="flex-end" spacing={1}>
          <Typography
            component={"span"}
            sx={{ fontSize: 12, fontWeight: 600, ml: 0.5 }}>
            🔄 Last Synced with External API
          </Typography>
          <Typography
            sx={{ fontSize: 12, color: "text.secondary", fontWeight: 400 }}>
            {data && data.latestFetchedAt
              ? dayjs
                  .tz(data.latestFetchedAt)
                  .format(`${dateFormat} ${timeFormat}`)
              : "Fetching..."}
          </Typography>
        </Stack>
      </Stack>
      <Stack
        direction="row"
        component="nav"
        spacing={1}
        mt={1.5}
        sx={{ overflowX: "auto", pb: 0.5 }}>
        {navigations.map((x) => (
          <NavItem key={x.label} to={x.to}>
            <Typography component="span" sx={{ fontWeight: 700 }}>
              {x.icon} {x.label}
            </Typography>
          </NavItem>
        ))}
      </Stack>
    </Stack>
  );
}

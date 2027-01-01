import { Box, Stack, Typography } from "@mui/material";
import dayjs from "dayjs";
import { Link } from "react-router";
import { Move } from "~/constants/moves";
import { navigations } from "~/constants/navigation";
import { colors, displayFont } from "~/constants/theme";
import { useGetMetaDataQuery } from "~/store/apiSlice";
import NavItem from "./navlink";
import PixelMoveAsset from "./pixelMoveAsset";

export default function Navbar() {
  const { data } = useGetMetaDataQuery();

  return (
    <Stack
      component="header"
      direction="row"
      sx={{
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px 28px",
        width: "100%",
        maxWidth: 1280,
        mx: "auto",
        p: "18px clamp(16px, 4vw, 40px)",
      }}
    >
      <Box
        component={Link}
        to="/"
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          color: colors.ink,
          textDecoration: "none",
          fontFamily: displayFont,
          fontSize: 30,
          lineHeight: 1,
        }}
      >
        <PixelMoveAsset move={Move.ROCK} sx={{ width: 48 }} />
        <span>RPS League</span>
      </Box>
      <Stack
        component="nav"
        aria-label="Main"
        direction="row"
        sx={{
          flexWrap: "wrap",
          gap: "4px",
          fontSize: "clamp(15px, 1.4vw, 17px)",
          fontWeight: 700,
          lineHeight: 1.2,
        }}
      >
        {navigations.map((x) => (
          <NavItem key={x.to} to={x.to}>
            {x.label}
          </NavItem>
        ))}
      </Stack>
      <Typography sx={{ fontSize: 14 }}>
        {data?.latestFetchedAt
          ? `Last synced ${dayjs.tz(data.latestFetchedAt).format("D MMM, HH:mm")} UTC`
          : "Syncing…"}
      </Typography>
    </Stack>
  );
}

import { Box, Typography } from "@mui/material";
import dayjs from "dayjs";
import { Link } from "react-router";
import { Move } from "~/constants/moves";
import { navigations } from "~/constants/navigation";
import { useGetMetaDataQuery } from "~/store/apiSlice";
import NavItem from "./navlink";
import PixelMoveAsset from "./pixelMoveAsset";

export default function Navbar() {
  const { data } = useGetMetaDataQuery();

  return (
    <Box
      component="header"
      className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-7 gap-y-3 px-4 sm:px-8 lg:px-10 py-4"
    >
      <Link
        to="/"
        className="flex items-center gap-2.5 font-display text-3xl leading-none text-ink no-underline"
      >
        <PixelMoveAsset move={Move.ROCK} className="w-12" />
        <Box component="span">RPS League</Box>
      </Link>
      <Box
        component="nav"
        aria-label="Main"
        className="flex flex-wrap gap-1 text-base leading-tight font-bold"
      >
        {navigations.map((x) => (
          <NavItem key={x.to} to={x.to}>
            {x.label}
          </NavItem>
        ))}
      </Box>
      <Typography className="text-sm">
        {data?.latestFetchedAt
          ? `Last synced ${dayjs.tz(data.latestFetchedAt).format("D MMM, HH:mm")} UTC`
          : "Syncing…"}
      </Typography>
    </Box>
  );
}

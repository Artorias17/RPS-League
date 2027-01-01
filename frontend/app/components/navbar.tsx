import { Typography } from "@mui/material";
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
    <header className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-x-7 gap-y-3 px-[clamp(16px,4vw,40px)] py-[18px]">
      <Link
        to="/"
        className="flex items-center gap-2.5 font-display text-[30px] leading-none text-ink no-underline"
      >
        <PixelMoveAsset move={Move.ROCK} className="w-12" />
        <span>RPS League</span>
      </Link>
      <nav
        aria-label="Main"
        className="flex flex-wrap gap-1 text-[length:clamp(15px,1.4vw,17px)] leading-[1.2] font-bold"
      >
        {navigations.map((x) => (
          <NavItem key={x.to} to={x.to}>
            {x.label}
          </NavItem>
        ))}
      </nav>
      <Typography className="text-[14px]">
        {data?.latestFetchedAt
          ? `Last synced ${dayjs.tz(data.latestFetchedAt).format("D MMM, HH:mm")} UTC`
          : "Syncing…"}
      </Typography>
    </header>
  );
}

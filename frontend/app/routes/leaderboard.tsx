import { Stack, Typography } from "@mui/material";
import { useGetLeaderboardInfiniteQuery } from "~/store/apiSlice";
import type { Route } from "./+types/leaderboard";
import {
  selectLeaderboardUI,
  setLeaderboardCurrentPage,
  setLeaderboardEndDate,
  setLeaderboardPageMode,
  setLeaderboardSort,
  setLeaderboardStartDate,
} from "~/store/uiSlice";
import { useSelector } from "react-redux";
import { defaultPageSize } from "~/constants/pageSize";
import { endOfToday, startOfToday } from "~/constants/today";
import { useAppDispatch } from "~/store";
import Error from "~/components/error";
import Loading from "~/components/loading";
import { PageNavigation } from "../components/pageNavigation";
import { withLeagueTitle } from "~/constants/meta";
import { DateRange } from "~/components/filter";
import Hero from "~/components/hero";
import PageBody from "~/components/pageBody";
import Podium from "~/components/podium";
import { colors } from "~/constants/theme";
import Legend from "~/components/legend";
import SortToggle from "~/components/sortToggle";
import Standings from "~/components/standings";
import { PARTS } from "~/constants/leaderboard";

export function meta({}: Route.MetaArgs) {
  return [
    { title: withLeagueTitle("Leaderboard") },
    { name: "description", content: "Top players by wins or win rate" },
  ];
}

export default function Leaderboard() {
  const dispatch = useAppDispatch();

  const {
    startDate = startOfToday(),
    endDate = endOfToday(),
    isSingleDayMode,
    currentPage,
    sort,
  } = useSelector(selectLeaderboardUI);

  const {
    data,
    isFetching,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useGetLeaderboardInfiniteQuery(
    {
      pageSize: defaultPageSize,
      timeStart: startDate,
      timeEnd: endDate,
      sort,
    },
    { refetchOnMountOrArgChange: 30 },
  );

  const loading = isFetching && !isFetchingNextPage;
  const page = Math.min(currentPage, data?.pages.length ?? 1);
  const players = data?.pages[page - 1]?.data ?? [];

  return (
    <>
      <Hero
        title="Leaderboard"
        color={colors.gold}
        side={
          <Podium
            players={loading || isError ? [] : (data?.pages[0]?.data ?? [])}
          />
        }
      >
        <DateRange
          startDate={startDate}
          endDate={endDate}
          isSingleDay={isSingleDayMode}
          onChange={(range) => {
            dispatch(setLeaderboardStartDate(range.startDate));
            dispatch(setLeaderboardEndDate(range.endDate));
            dispatch(setLeaderboardPageMode(range.isSingleDay));
            dispatch(setLeaderboardCurrentPage(1));
          }}
        />
      </Hero>
      <PageBody>
        <Stack
          direction="row"
          sx={{
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "14px",
            mb: "18px",
          }}
        >
          <Legend items={PARTS} sx={{ gap: "6px 18px", fontSize: 15 }} />
          <SortToggle
            value={sort}
            onChange={(x) => {
              dispatch(setLeaderboardSort(x));
              dispatch(setLeaderboardCurrentPage(1));
            }}
          />
        </Stack>
        {loading && <Loading rows={8} height={56} />}
        {isError && <Error message="Error loading leaderboard." />}
        {!loading && !isError && data && (
          <>
            {players.length === 0 ? (
              <Typography sx={{ py: 4, textAlign: "center" }}>
                No matches for these dates.
              </Typography>
            ) : (
              <>
                <Standings players={players} />
                <PageNavigation
                  currentPage={page}
                  loadedPages={data.pages.length}
                  hasNextPage={hasNextPage}
                  isFetchingNextPage={isFetchingNextPage}
                  fetchNextPage={fetchNextPage}
                  onPageChange={(x) => dispatch(setLeaderboardCurrentPage(x))}
                />
              </>
            )}
          </>
        )}
      </PageBody>
    </>
  );
}

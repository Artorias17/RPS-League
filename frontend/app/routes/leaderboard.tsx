import { Stack } from "@mui/material";
import SectionHeader from "~/components/sectionHeader";
import { LeaderboardCard } from "~/components/leaderboardCard";
import { api, useGetLeaderboardInfiniteQuery } from "~/store/apiSlice";
import type { Route } from "./+types/leaderboard";
import {
  selectLeaderboardUI,
  setLeaderboardCurrentPage,
  setLeaderboardEndDate,
  setLeaderboardPageMode,
  setLeaderboardStartDate,
} from "~/store/uiSlice";
import { useSelector } from "react-redux";
import { defaultPageSize } from "~/constants/pageSize";
import { useAppDispatch } from "~/store";
import Error from "~/components/error";
import Loading from "~/components/loading";
import { PageNavigation } from "../components/pageNavigation";
import { withLeagueTitle } from "~/constants/meta";
import { FilterForm } from "~/components/filter";

export function meta({}: Route.MetaArgs) {
  return [
    { title: withLeagueTitle("Leaderboard") },
    { name: "description", content: "Top players ranked by win rate" },
  ];
}

export default function Leaderboard() {
  const dispatch = useAppDispatch();

  const { startDate, endDate, isSingleDayMode, currentPage } =
    useSelector(selectLeaderboardUI);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useGetLeaderboardInfiniteQuery({
    pageSize: defaultPageSize,
    timeStart: startDate,
    timeEnd: endDate,
  });

  return (
    <>
      <SectionHeader title="Leaderboard" />
      <FilterForm
        showAutocomplete={false}
        startDate={startDate}
        endDate={endDate}
        showEndDate={true}
        disableEndDate={isSingleDayMode}
        loadLoading={isLoading || isFetching}
        onLoadClick={({ startDate, endDate, isSingleDay }) => {
          dispatch(setLeaderboardStartDate(startDate));
          dispatch(setLeaderboardEndDate(endDate));
          dispatch(setLeaderboardPageMode(isSingleDay));
          dispatch(setLeaderboardCurrentPage(1));
          dispatch(
            api.util.invalidateTags([
              { type: "Leaderboard" as const, id: "LIST" },
            ]),
          );
        }}
      />
      {isLoading && <Loading />}
      {isError && <Error message="Error loading leaderboard." />}
      {!isLoading && !isError && (
        <>
          <Stack gap={1.5} mt={4}>
            {data &&
              data.pages[currentPage - 1]?.data.map((player) => (
                <LeaderboardCard
                  key={player.name}
                  rank={player.rank}
                  player={player.name}
                  wins={player.wins}
                  losses={player.losses}
                  draws={player.draws}
                  matches={player.matches}
                />
              ))}
          </Stack>
          {data && data.pages[currentPage - 1]?.data.length > 0 && (
            <PageNavigation
              currentPage={currentPage}
              dataPagesLength={data.pages.length}
              hasNextPage={hasNextPage}
              isFetchingNextPage={isFetchingNextPage}
              onPrev={() =>
                dispatch(setLeaderboardCurrentPage(currentPage - 1))
              }
              onNext={async () => {
                if (currentPage < data.pages.length) {
                  dispatch(setLeaderboardCurrentPage(currentPage + 1));
                }
                if (currentPage === data.pages.length && hasNextPage) {
                  await fetchNextPage();
                  dispatch(setLeaderboardCurrentPage(currentPage + 1));
                  return;
                }
              }}
            />
          )}
        </>
      )}
    </>
  );
}

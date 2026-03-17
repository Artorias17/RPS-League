import { Stack } from "@mui/material";
import SectionHeader from "~/components/sectionHeader";
import {
  api,
  ApiSearchParamsKeys,
  useGetGameResultsInfiniteQuery,
  type ApiSearchParams,
} from "~/store/apiSlice";
import {
  selectResultsUI,
  setResultsCurrentPage,
  setResultsStartDate,
} from "~/store/uiSlice";
import { useSelector } from "react-redux";
import { defaultPageSize } from "~/constants/pageSize";
import dayjs from "dayjs";
import { useAppDispatch } from "~/store";
import Error from "~/components/error";
import Loading from "~/components/loading";
import { useEffect, useState } from "react";
import { MatchCard } from "~/components/matchCard";
import type { Route } from "./+types/results";
import { withLeagueTitle } from "~/constants/meta";
import { PageNavigation } from "~/components/pageNavigation";
import { FilterForm } from "~/components/filter";

export function meta({}: Route.MetaArgs) {
  return [
    { title: withLeagueTitle("Results") },
    { name: "description", content: "Browse match history by date." },
  ];
}

export default function Results() {
  const dispatch = useAppDispatch();

  const { startDate, currentPage } = useSelector(selectResultsUI);

  const [endDate, setEndDate] = useState(
    dayjs.tz(startDate).endOf("day").valueOf(),
  );

  useEffect(() => {
    setEndDate(dayjs.tz(startDate).endOf("day").valueOf());
  }, [startDate]);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useGetGameResultsInfiniteQuery({
    pageSize: defaultPageSize,
    timeStart: startDate,
    timeEnd: dayjs.tz(startDate).endOf("day").valueOf(),
  });

  return (
    <>
      <SectionHeader title="Game Results" />
      <FilterForm
        showAutocomplete={false}
        showEndDate={false}
        startDate={startDate}
        loadLoading={isLoading || isFetching}
        onLoadClick={({ startDate: newStartDate }) => {
          dispatch(setResultsStartDate(newStartDate));
          dispatch(setResultsCurrentPage(1));
          dispatch(
            api.util.invalidateTags([
              {
                type: "GameResults",
                id: JSON.stringify(
                  {
                    pageSize: defaultPageSize,
                    timeStart: startDate,
                    timeEnd: endDate,
                  } as ApiSearchParams,
                  ApiSearchParamsKeys,
                ),
              },
            ]),
          );
        }}
      />
      {(isLoading || isFetching) && <Loading />}
      {isError && <Error message="Error loading Game Results." />}
      {!isLoading && !isFetching && !isError && (
        <>
          <Stack gap={2} my={4}>
            {data &&
              data.pages[currentPage - 1]?.data.map((x) => (
                <MatchCard
                  key={x.gameId}
                  dateTime={dayjs.tz(x.time)}
                  playerA={x.playerAName}
                  moveA={x.playerAMove}
                  playerB={x.playerBName}
                  moveB={x.playerBMove}
                  winner={x.result}
                />
              ))}
          </Stack>
          {data && data.pages[currentPage - 1]?.data.length > 0 && (
            <PageNavigation
              currentPage={currentPage}
              dataPagesLength={data.pages.length}
              hasNextPage={hasNextPage}
              isFetchingNextPage={isFetchingNextPage}
              onPrev={() => dispatch(setResultsCurrentPage(currentPage - 1))}
              onNext={async () => {
                if (currentPage < data.pages.length) {
                  dispatch(setResultsCurrentPage(currentPage + 1));
                }

                if (currentPage === data.pages.length && hasNextPage) {
                  await fetchNextPage();
                  dispatch(setResultsCurrentPage(currentPage + 1));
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

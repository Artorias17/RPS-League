import { Box, Button, IconButton, Stack, Typography } from "@mui/material";
import SectionHeader from "~/components/sectionHeader";
import { useGetGameResultsInfiniteQuery } from "~/store/apiSlice";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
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
import { useState } from "react";
import { MatchCard } from "~/components/matchCard";
import type { Route } from "./+types/results";
import { dateFormat } from "~/constants/dayjsFormats";
import { ArrowLeftIcon, ArrowRightIcon } from "@mui/x-date-pickers";
import { withLeagueTitle } from "~/constants/meta";

export function meta({}: Route.MetaArgs) {
  return [
    { title: withLeagueTitle("Results") },
    { name: "description", content: "Browse match history by date." },
  ];
}

export default function Results() {
  const dispatch = useAppDispatch();

  const { startDate, currentPage } = useSelector(selectResultsUI);

  const [datePickerStartDate, setDatePickerStartDate] = useState(
    dayjs.tz(startDate).startOf("day").valueOf(),
  );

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
      <Stack direction="row" gap={3}>
        <DatePicker
          format={dateFormat}
          value={dayjs.tz(datePickerStartDate)}
          onChange={(x) =>
            x && setDatePickerStartDate(x.startOf("day").valueOf())
          }
        />
        <Button
          variant="outlined"
          loading={isLoading || isFetching}
          onClick={() => {
            dispatch(setResultsStartDate(datePickerStartDate));
            dispatch(setResultsCurrentPage(1));
          }}
          sx={{ px: 4 }}>
          Load
        </Button>
      </Stack>
      {(isLoading || isFetching) && <Loading />}
      {isError && (
        <Error message="Error loading Game Results. Please Refresh." />
      )}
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
            <Stack
              direction="row"
              justifyContent="center"
              alignItems="center"
              gap={2}
              mt={4}>
              <IconButton
                onClick={() => dispatch(setResultsCurrentPage(currentPage - 1))}
                disabled={currentPage === 1}
                sx={{ px: 4 }}>
                Previous
              </IconButton>
              <ArrowLeftIcon />
              <IconButton
                onClick={async () => {
                  if (currentPage < data.pages.length) {
                    dispatch(setResultsCurrentPage(currentPage + 1));
                  }

                  if (currentPage === data.pages.length && hasNextPage) {
                    await fetchNextPage();
                    dispatch(setResultsCurrentPage(currentPage + 1));
                    return;
                  }
                }}
                disabled={
                  isFetchingNextPage ||
                  (currentPage === data?.pages.length && !hasNextPage)
                }
                sx={{ px: 4 }}
                loading={isFetchingNextPage}>
                <ArrowRightIcon />
              </IconButton>
            </Stack>
          )}
        </>
      )}
    </>
  );
}

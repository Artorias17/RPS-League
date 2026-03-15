import {
  Box,
  Button,
  FormControlLabel,
  Stack,
  Switch,
  Typography,
} from "@mui/material";
import SectionHeader from "~/components/sectionHeader";
import { LeaderboardCard } from "~/components/leaderboardCard";
import { useGetLeaderboardInfiniteQuery } from "~/store/apiSlice";
import type { Route } from "./+types/leaderboard";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import {
  selectLeaderboardUI,
  setLeaderboardCurrentPage,
  setLeaderboardEndDate,
  setLeaderboardPageMode,
  setLeaderboardStartDate,
} from "~/store/uiSlice";
import { useSelector } from "react-redux";
import { defaultPageSize } from "~/constants/pageSize";
import dayjs from "dayjs";
import { useAppDispatch } from "~/store";
import Error from "~/components/error";
import Loading from "~/components/loading";
import { useState } from "react";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Leaderboard — RPS League" },
    { name: "description", content: "Top players ranked by win rate" },
  ];
}

export default function Leaderboard() {
  const dispatch = useAppDispatch();

  const { startDate, endDate, isSingleDayMode, currentPage } =
    useSelector(selectLeaderboardUI);

  const [datePickerStartDate, setDatePickerStartDate] = useState(
    dayjs.tz(startDate).startOf("day").valueOf(),
  );
  const [datePickerEndDate, setDatePickerEndDate] = useState(
    dayjs.tz(endDate).endOf("day").valueOf(),
  );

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
      <Stack direction="row" gap={3}>
        <DatePicker
          value={dayjs.tz(datePickerStartDate)}
          onChange={(x) =>
            x && setDatePickerStartDate(x.startOf("day").valueOf())
          }
        />
        <DatePicker
          disabled={isSingleDayMode}
          value={dayjs.tz(datePickerEndDate)}
          onChange={(x) => x && setDatePickerEndDate(x.endOf("day").valueOf())}
        />
        <FormControlLabel
          label="Single Day"
          labelPlacement="start"
          control={
            <Switch
              checked={isSingleDayMode}
              onChange={(_, checked) => {
                dispatch(setLeaderboardPageMode(checked));
                if (checked) {
                  setDatePickerEndDate(datePickerStartDate);
                }
              }}
            />
          }
        />
        <Button
          variant="outlined"
          sx={{ px: 4 }}
          loading={isLoading || isFetching}
          onClick={() => {
            dispatch(setLeaderboardStartDate(datePickerStartDate));
            dispatch(setLeaderboardEndDate(datePickerEndDate));
            dispatch(setLeaderboardCurrentPage(1));
          }}>
          Load
        </Button>
      </Stack>
      {(isLoading || isFetching) && <Loading />}
      {isError && (
        <Error message="Error loading leaderboard. Please Refresh." />
      )}
      {!isLoading && !isFetching && !isError && !!data && (
        <>
          <Stack gap={1.5}>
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
          <Box display="flex" justifyContent="center" mt={4}>
            <Button
              variant="outlined"
              sx={{ px: 4 }}
              onClick={() =>
                dispatch(setLeaderboardCurrentPage(currentPage - 1))
              }
              disabled={currentPage === 1}>
              Previous
            </Button>
            <Typography>{currentPage}</Typography>
            <Button
              variant="outlined"
              sx={{ px: 4 }}
              onClick={async () => {
                if (currentPage < data.pages.length) {
                  dispatch(setLeaderboardCurrentPage(currentPage + 1));
                }

                if (currentPage === data.pages.length && hasNextPage) {
                  await fetchNextPage();
                  dispatch(setLeaderboardCurrentPage(currentPage + 1));
                  return;
                }
              }}
              disabled={
                isFetchingNextPage ||
                (currentPage === data?.pages.length && !hasNextPage)
              }>
              {isFetchingNextPage ? "Loading..." : "Next"}
            </Button>
          </Box>
        </>
      )}
    </>
  );
}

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
  setLeaderboardPageMode,
  setLeaderboardStartDate,
} from "~/store/uiSlice";
import { useSelector } from "react-redux";
import { defaultPageSize } from "~/constants/pageSize";
import dayjs from "dayjs";
import { useAppDispatch } from "~/store";
import Error from "~/components/error";
import Loading from "~/components/loading";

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

  const {
    data,
    isLoading,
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
      <Stack direction="row">
        <DatePicker
          value={dayjs(startDate)}
          onChange={(x) =>
            x && dispatch(setLeaderboardStartDate(x.startOf("day").valueOf()))
          }
        />
        <DatePicker
          value={dayjs(endDate)}
          onChange={(x) =>
            x && dispatch(setLeaderboardStartDate(x.endOf("day").valueOf()))
          }
        />
        <FormControlLabel
          label="Single Day"
          labelPlacement="start"
          control={
            <Switch
              checked={isSingleDayMode}
              onChange={(_, checked) =>
                dispatch(setLeaderboardPageMode(checked))
              }
            />
          }
        />
      </Stack>
      {isLoading && <Loading />}
      {isError && <Error />}
      {(!isLoading || !isError || !!data) && (
        <>
          <Stack gap={1.5}>
            {data &&
              data.pages[currentPage - 1].data.map((player, index) => (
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
              onClick={() =>
                dispatch(setLeaderboardCurrentPage(currentPage - 1))
              }
              disabled={currentPage === 1}
              sx={{ minWidth: 160 }}>
              Previous
            </Button>
            <Typography>{currentPage}</Typography>
            <Button
              variant="outlined"
              onClick={() => {
                if (currentPage === data?.pages.length) {
                  fetchNextPage();
                } else {
                  dispatch(setLeaderboardCurrentPage(currentPage + 1));
                }
              }}
              disabled={isFetchingNextPage || !hasNextPage}
              sx={{ minWidth: 160 }}>
              {isFetchingNextPage ? "Loading..." : "Next"}
            </Button>
          </Box>
        </>
      )}
    </>
  );
}

import { Button, Stack } from "@mui/material";
import {
  useGetGameResultsInfiniteQuery,
  useGetMetaDataQuery,
} from "~/store/apiSlice";
import {
  selectResultsUI,
  setResultsCurrentPage,
  setResultsStartDate,
} from "~/store/uiSlice";
import { useSelector } from "react-redux";
import { defaultPageSize } from "~/constants/pageSize";
import { startOfToday } from "~/constants/today";
import dayjs from "dayjs";
import { useAppDispatch } from "~/store";
import Error from "~/components/error";
import Loading from "~/components/loading";
import MatchList from "~/components/matchList";
import type { Route } from "./+types/results";
import { withLeagueTitle } from "~/constants/meta";
import { DateField } from "~/components/filter";
import Hero from "~/components/hero";
import Mascot from "~/components/mascot";
import PageBody from "~/components/pageBody";
import { moveColors } from "~/constants/theme";
import { Move } from "~/constants/moves";

export function meta({}: Route.MetaArgs) {
  return [
    { title: withLeagueTitle("By date") },
    { name: "description", content: "Browse match history by date." },
  ];
}

export default function Results() {
  const dispatch = useAppDispatch();

  const { startDate = startOfToday(), currentPage } =
    useSelector(selectResultsUI);
  const { data: metadata } = useGetMetaDataQuery();

  const {
    data,
    isFetching,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useGetGameResultsInfiniteQuery(
    {
      pageSize: defaultPageSize,
      timeStart: startDate,
      timeEnd: dayjs.tz(startDate).endOf("day").valueOf(),
    },
    { refetchOnMountOrArgChange: 30 },
  );

  const day = dayjs.tz(startDate);
  const load = (date: number) => {
    dispatch(setResultsStartDate(date));
    dispatch(setResultsCurrentPage(1));
  };

  const loading = isFetching && !isFetchingNextPage;
  // The remembered page may be gone from the cache
  const page = Math.min(currentPage, data?.pages.length ?? 1);
  const matches = data?.pages[page - 1]?.data ?? [];

  return (
    <>
      <Hero
        title={day.format("dddd D MMMM")}
        color={moveColors[Move.PAPER].full}
        side={<Mascot move={Move.PAPER} />}
      >
        <Stack
          direction="row"
          sx={{
            flexWrap: "wrap",
            alignItems: "flex-end",
            gap: "10px",
          }}
        >
          <Button
            aria-label="Previous day"
            sx={{ borderRadius: "16px", minWidth: 56, px: 0, fontSize: 30 }}
            disabled={
              !!metadata && !day.isAfter(dayjs.tz(metadata.earliestTime), "day")
            }
            onClick={() => load(day.subtract(1, "day").valueOf())}
          >
            ‹
          </Button>
          <DateField
            label="Date"
            value={startDate}
            onChange={(x) => load(x.startOf("day").valueOf())}
          />
          <Button
            aria-label="Next day"
            sx={{ borderRadius: "16px", minWidth: 56, px: 0, fontSize: 30 }}
            disabled={!day.isBefore(dayjs.tz(), "day")}
            onClick={() => load(day.add(1, "day").valueOf())}
          >
            ›
          </Button>
        </Stack>
      </Hero>
      <PageBody>
        {loading && <Loading />}
        {isError && <Error message="Error loading Game Results." />}
        {!loading && !isError && data && (
          <MatchList
            matches={matches}
            emptyMessage="No matches on this day."
            pagination={{
              currentPage: page,
              loadedPages: data.pages.length,
              hasNextPage,
              isFetchingNextPage,
              fetchNextPage,
              onPageChange: (x) => dispatch(setResultsCurrentPage(x)),
            }}
          />
        )}
      </PageBody>
    </>
  );
}

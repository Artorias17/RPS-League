import { Autocomplete, Stack, TextField, Typography } from "@mui/material";
import {
  useGetGamePlayersQuery,
  useGetGamePlayerStatsQuery,
  useGetGameResultsInfiniteQuery,
} from "~/store/apiSlice";
import {
  selectPlayerUI,
  setPlayerCurrentPage,
  setPlayerEndDate,
  setPlayerPageMode,
  setPlayerSearched,
  setPlayerStartDate,
} from "~/store/uiSlice";
import { useSelector } from "react-redux";
import { useAppDispatch } from "~/store";
import Error from "~/components/error";
import Loading from "~/components/loading";
import type { Route } from "./+types/player";
import { defaultPageSize } from "~/constants/pageSize";
import { endOfToday, startOfToday } from "~/constants/today";
import { withLeagueTitle } from "~/constants/meta";
import { DateRange } from "~/components/filter";
import Hero from "~/components/hero";
import Mascot from "~/components/mascot";
import PageBody from "~/components/pageBody";
import { Move, moves } from "~/constants/moves";
import { moveColors } from "~/constants/theme";
import FavouriteThrows from "~/components/favouriteThrows";
import MatchList from "~/components/matchList";
import PlayerRecord from "~/components/playerRecord";
import { throwCount } from "~/constants/throwCount";

export function meta({}: Route.MetaArgs) {
  return [
    { title: withLeagueTitle("Player") },
    {
      name: "description",
      content: "Search for a player to view their stats.",
    },
  ];
}

export default function Player() {
  const dispatch = useAppDispatch();

  const {
    currentPage,
    searchedPlayer,
    startDate = startOfToday(),
    endDate = endOfToday(),
    isSingleDayMode,
  } = useSelector(selectPlayerUI);

  const {
    data: players,
    isLoading: isLoadingPlayers,
    isError: isErrorPlayers,
  } = useGetGamePlayersQuery();

  const {
    data: stats,
    isFetching: isFetchingStats,
    isError: isErrorStats,
  } = useGetGamePlayerStatsQuery(
    { name: searchedPlayer, timeStart: startDate, timeEnd: endDate },
    { skip: !searchedPlayer, refetchOnMountOrArgChange: 30 },
  );

  const {
    data: gameResults,
    isFetching: isFetchingResults,
    isError: isErrorResults,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useGetGameResultsInfiniteQuery(
    {
      playerName: searchedPlayer,
      pageSize: defaultPageSize,
      timeStart: startDate,
      timeEnd: endDate,
    },
    { skip: !searchedPlayer, refetchOnMountOrArgChange: 30 },
  );

  const loading = isFetchingStats || (isFetchingResults && !isFetchingNextPage);
  const isError = isErrorStats || isErrorResults;
  // The remembered page may be gone from the cache
  const page = Math.min(currentPage, gameResults?.pages.length ?? 1);
  const matches = gameResults?.pages[page - 1]?.data ?? [];

  const favourite =
    stats && searchedPlayer
      ? moves.reduce((a, b) =>
          throwCount(stats, b) > throwCount(stats, a) ? b : a,
        )
      : Move.SCISSORS;

  return (
    <>
      <Hero
        title={searchedPlayer || "Player"}
        color={moveColors[Move.ROCK].full}
        side={<Mascot move={favourite} />}
      >
        <Autocomplete
          options={players ?? []}
          disabled={!players}
          loading={isLoadingPlayers}
          value={searchedPlayer || null}
          onChange={(_, value) => {
            dispatch(setPlayerSearched(value ?? ""));
            dispatch(setPlayerCurrentPage(1));
          }}
          sx={{ maxWidth: 320, mb: "24px" }}
          renderInput={(params) => (
            <TextField {...params} label="Find a player" />
          )}
        />
        <DateRange
          startDate={startDate}
          endDate={endDate}
          isSingleDay={isSingleDayMode}
          onChange={(range) => {
            dispatch(setPlayerStartDate(range.startDate));
            dispatch(setPlayerEndDate(range.endDate));
            dispatch(setPlayerPageMode(range.isSingleDay));
            dispatch(setPlayerCurrentPage(1));
          }}
        />
      </Hero>
      <PageBody>
        {isErrorPlayers && <Error message="Error loading Player List" />}
        {!searchedPlayer && (
          <Typography sx={{ py: 4, textAlign: "center" }}>
            Search for a player to see their record.
          </Typography>
        )}
        {searchedPlayer && loading && <Loading cards />}
        {searchedPlayer && isError && (
          <Error message="Error loading Player Details." />
        )}
        {searchedPlayer && !loading && !isError && stats && gameResults && (
          <>
            <Stack
              direction="row"
              sx={{
                flexWrap: "wrap",
                gap: "20px",
                mb: "40px",
              }}
            >
              <PlayerRecord stats={stats} />
              <FavouriteThrows stats={stats} />
            </Stack>
            <Typography variant="h2" sx={{ mb: "20px" }}>
              Matches
            </Typography>
            <MatchList
              matches={matches}
              showDate={!isSingleDayMode}
              emptyMessage="No matches to show for these dates."
              pagination={{
                currentPage: page,
                loadedPages: gameResults.pages.length,
                hasNextPage,
                isFetchingNextPage,
                fetchNextPage,
                onPageChange: (x) => dispatch(setPlayerCurrentPage(x)),
              }}
            />
          </>
        )}
      </PageBody>
    </>
  );
}

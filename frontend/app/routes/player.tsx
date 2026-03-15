import {
  Autocomplete,
  Box,
  Button,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SectionHeader from "~/components/sectionHeader";
import {
  useGetGamePlayersQuery,
  useGetGamePlayerStatsQuery,
  useGetGameResultsInfiniteQuery,
} from "~/store/apiSlice";
import {
  selectPlayerUI,
  setPlayerCurrentPage,
  setPlayerSearched,
} from "~/store/uiSlice";
import { useSelector } from "react-redux";
import { useAppDispatch } from "~/store";
import Error from "~/components/error";
import Loading from "~/components/loading";
import { MatchCard } from "~/components/matchCard";
import type { Route } from "./+types/results";
import { defaultPageSize } from "~/constants/pageSize";
import CircularStat from "~/components/circularStat";
import { StatBox } from "~/components/statBox";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Player — RPS League" },
    {
      name: "description",
      content: "Search for a player to view their stats.",
    },
  ];
}

export default function Player() {
  const dispatch = useAppDispatch();

  const { currentPage, searchedPlayer } = useSelector(selectPlayerUI);

  const {
    data: players,
    isLoading: isLoadingPlayers,
    isError: isErrorPlayers,
  } = useGetGamePlayersQuery(searchedPlayer);

  const {
    data: playerStats,
    isLoading: isLoadingPlayerStats,
    isError: isErrorPlayerStats,
  } = useGetGamePlayerStatsQuery(searchedPlayer);

  const {
    data: gameResults,
    isLoading: isLoadingGameResults,
    isFetching: isFetchingGameResults,
    isError: isErrorGameResults,
    isFetchingNextPage: isFetchingNextPageGameResults,
    hasNextPage: hasNextPageGameResults,
    fetchNextPage,
  } = useGetGameResultsInfiniteQuery({
    playerName: searchedPlayer,
    pageSize: defaultPageSize,
    timeStart: 0,
    timeEnd: 0,
  });

  return (
    <>
      <SectionHeader title="Player" />
      <Stack direction="row" gap={3}>
        {(!isLoadingPlayers || !isErrorPlayers) && players && (
          <Autocomplete
            disablePortal
            options={players}
            onChange={(_, value) => value && dispatch(setPlayerSearched(value))}
            sx={{ width: 300 }}
            renderInput={(params) => (
              <TextField {...params} label="Search for players" />
            )}
          />
        )}
      </Stack>
      {isLoadingPlayerStats && <Loading />}
      {isErrorPlayerStats && <Error />}
      {!isLoadingPlayerStats && !isErrorPlayerStats && playerStats && (
        <>
          {/* Stats Grid */}
          <Stack direction="row" gap={4} alignItems="center">
            {/* Matches */}
            <StatBox stat={playerStats.matches} statName="matches" />

            {/* Wins */}
            <StatBox stat={playerStats.wins} statName="wins" />

            {/* Losses */}
            <StatBox
              stat={playerStats.losses}
              statFontColor="error.main"
              statName="losses"
            />

            {/* Draws */}
            <StatBox
              stat={playerStats.draws}
              statFontColor="text.secondary"
              statName="draws"
            />

            {/* Win Rate Circle */}
            <CircularStat
              variant="determinate"
              value={
                playerStats.matches
                  ? (playerStats.wins / playerStats.matches) * 100
                  : 0
              }
            />
          </Stack>
        </>
      )}
      {(isLoadingGameResults || isFetchingGameResults) && <Loading />}
      {isErrorGameResults && <Error />}
      {!isLoadingGameResults &&
        !isFetchingGameResults &&
        !isErrorGameResults &&
        !!gameResults && (
          <>
            <Stack gap={1.5}>
              {gameResults &&
                gameResults.pages[currentPage - 1]?.data.map((x) => (
                  <MatchCard
                    key={x.gameId}
                    dateTime={new Date(x.time)}
                    playerA={x.playerAName}
                    moveA={x.playerAMove}
                    playerB={x.playerBName}
                    moveB={x.playerBMove}
                    winner={x.result}
                  />
                ))}
            </Stack>
            <Box display="flex" justifyContent="center" mt={4}>
              <Button
                variant="outlined"
                onClick={() => dispatch(setPlayerCurrentPage(currentPage - 1))}
                disabled={currentPage === 1}
                sx={{ px: 4 }}>
                Previous
              </Button>
              <Typography>{currentPage}</Typography>
              <Button
                variant="outlined"
                onClick={async () => {
                  if (currentPage < gameResults.pages.length) {
                    dispatch(setPlayerCurrentPage(currentPage + 1));
                  }

                  if (
                    currentPage === gameResults.pages.length &&
                    hasNextPageGameResults
                  ) {
                    await fetchNextPage();
                    dispatch(setPlayerCurrentPage(currentPage + 1));
                    return;
                  }
                }}
                disabled={
                  isFetchingNextPageGameResults ||
                  (currentPage === gameResults.pages.length &&
                    !hasNextPageGameResults)
                }
                sx={{ px: 4 }}>
                {isFetchingNextPageGameResults ? "Loading..." : "Next"}
              </Button>
            </Box>
          </>
        )}
    </>
  );
}

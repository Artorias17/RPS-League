import { Autocomplete, Stack, TextField, Typography } from "@mui/material";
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
import { calculateWinRate } from "~/constants/calculateWinRate";
import dayjs from "dayjs";
import { withLeagueTitle } from "~/constants/meta";
import { PageNavigation } from "~/components/pageNavigation";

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

  const { currentPage, searchedPlayer, startDate, endDate } =
    useSelector(selectPlayerUI);

  const {
    data: players,
    isLoading: isLoadingPlayers,
    isError: isErrorPlayers,
  } = useGetGamePlayersQuery();

  const {
    data: playerStats,
    isLoading: isLoadingPlayerStats,
    isError: isErrorPlayerStats,
  } = useGetGamePlayerStatsQuery(searchedPlayer, { skip: !searchedPlayer });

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
  });

  // Combine loading and error states
  const isLoadingCombined =
    isLoadingPlayerStats || isLoadingGameResults || isFetchingGameResults;
  const isErrorCombined = isErrorPlayerStats || isErrorGameResults;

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
      {isLoadingCombined && <Loading />}
      {isErrorCombined && (
        <Error message="Error loading Player Details. Please Refresh." />
      )}
      {!isLoadingCombined && !isErrorCombined && playerStats && gameResults && (
        <>
          <Stack gap={2} my={4}>
            <Typography
              variant="h4"
              color="primary"
              fontWeight="bold"
              sx={{ letterSpacing: 1 }}>
              {searchedPlayer}
            </Typography>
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
                value={calculateWinRate(playerStats.wins, playerStats.matches)}
              />
            </Stack>
          </Stack>
          <Stack gap={1.5}>
            {gameResults &&
              gameResults.pages[currentPage - 1]?.data.map((x) => (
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
          <PageNavigation
            currentPage={currentPage}
            dataPagesLength={gameResults.pages.length}
            hasNextPage={hasNextPageGameResults}
            isFetchingNextPage={isFetchingNextPageGameResults}
            onPrev={() => dispatch(setPlayerCurrentPage(currentPage - 1))}
            onNext={async () => {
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
          />
        </>
      )}
    </>
  );
}

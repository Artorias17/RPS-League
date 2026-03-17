import { Stack, Typography } from "@mui/material";
import SectionHeader from "~/components/sectionHeader";
import {
  api,
  ApiSearchParamsKeys,
  useGetGamePlayersQuery,
  useGetGamePlayerStatsQuery,
  useGetGameResultsInfiniteQuery,
  type ApiSearchParams,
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
import { MatchCard } from "~/components/matchCard";
import type { Route } from "./+types/results";
import { defaultPageSize } from "~/constants/pageSize";
import CircularStat from "~/components/circularStat";
import { StatBox } from "~/components/statBox";
import { calculateWinRate } from "~/constants/calculateWinRate";
import dayjs from "dayjs";
import { withLeagueTitle } from "~/constants/meta";
import { PageNavigation } from "~/components/pageNavigation";
import { FilterForm } from "~/components/filter";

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

  const { currentPage, searchedPlayer, startDate, endDate, isSingleDayMode } =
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
    isError: isErrorGameResults,
    isFetchingNextPage: isFetchingNextPageGameResults,
    hasNextPage: hasNextPageGameResults,
    fetchNextPage,
  } = useGetGameResultsInfiniteQuery(
    {
      playerName: searchedPlayer,
      pageSize: defaultPageSize,
      timeStart: startDate,
      timeEnd: endDate,
    },
    { skip: !searchedPlayer },
  );

  // Combine loading and error states
  const isLoadingCombined = isLoadingPlayerStats || isLoadingGameResults;
  const isErrorCombined = isErrorPlayerStats || isErrorGameResults;

  return (
    <>
      <SectionHeader title="Player" />
      <FilterForm
        showAutocomplete={true}
        autocompleteOptions={players ?? []}
        autocompleteDisabled={!players}
        autocompleteLoading={isLoadingPlayers}
        autocompleteValue={searchedPlayer}
        autocompleteLabel="Search for players"
        startDate={startDate}
        showEndDate={true}
        endDate={endDate}
        disableEndDate={isSingleDayMode}
        loadLoading={isLoadingPlayerStats || isLoadingGameResults}
        onLoadClick={({
          autocompleteValue,
          startDate: datePickerStartDate,
          endDate: datePickerEndDate,
          isSingleDay,
        }) => {
          dispatch(setPlayerSearched(autocompleteValue));
          dispatch(setPlayerStartDate(datePickerStartDate));
          dispatch(setPlayerEndDate(datePickerEndDate));
          dispatch(setPlayerPageMode(isSingleDay));
          dispatch(setPlayerCurrentPage(1));
          dispatch(
            api.util.invalidateTags([
              { type: "PlayerStats", id: "LIST" },
              {
                type: "GameResults",
                id: JSON.stringify(
                  {
                    playerName: searchedPlayer,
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
      {isErrorPlayers && <Error message="Error loading Player List" />}

      {isLoadingCombined && <Loading />}
      {isErrorCombined && <Error message="Error loading Player Details." />}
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
            <Stack direction="row" gap={4} alignItems="center">
              <StatBox stat={playerStats.matches} statName="matches" />
              <StatBox stat={playerStats.wins} statName="wins" />
              <StatBox
                stat={playerStats.losses}
                statFontColor="error.main"
                statName="losses"
              />
              <StatBox
                stat={playerStats.draws}
                statFontColor="text.secondary"
                statName="draws"
              />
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

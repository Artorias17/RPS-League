import {
  Autocomplete,
  Button,
  FormControlLabel,
  Stack,
  Switch,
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
import { useState } from "react";
import { dateFormat } from "~/constants/dayjsFormats";
import { DatePicker } from "@mui/x-date-pickers";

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

  const [datePickerStartDate, setDatePickerStartDate] = useState(
    dayjs.tz(startDate).startOf("day").valueOf(),
  );
  const [datePickerEndDate, setDatePickerEndDate] = useState(
    dayjs.tz(endDate).endOf("day").valueOf(),
  );

  const [autoCompletePlayer, setAutoCompletePlayer] = useState(searchedPlayer);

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
      <Stack direction="row" gap={3}>
        <Autocomplete
          disablePortal
          options={players ?? []}
          disabled={!players}
          value={autoCompletePlayer}
          onChange={(_, value) => value && setAutoCompletePlayer(value)}
          loading={isLoadingPlayers}
          sx={{ width: 300 }}
          renderInput={(params) => (
            <TextField {...params} label="Search for players" />
          )}
        />
        <DatePicker
          format={dateFormat}
          disabled={!players}
          value={dayjs.tz(datePickerStartDate)}
          onChange={(x) =>
            x && setDatePickerStartDate(x.startOf("day").valueOf())
          }
        />
        <DatePicker
          format={dateFormat}
          disabled={isSingleDayMode || !players}
          value={dayjs.tz(datePickerEndDate)}
          onChange={(x) => x && setDatePickerEndDate(x.endOf("day").valueOf())}
        />
        <FormControlLabel
          label="Single Day"
          labelPlacement="start"
          disabled={!players}
          control={
            <Switch
              checked={isSingleDayMode}
              onChange={(_, checked) => {
                dispatch(setPlayerPageMode(checked));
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
          disabled={!players}
          loading={isLoadingPlayerStats || isLoadingGameResults}
          onClick={() => {
            dispatch(setPlayerSearched(autoCompletePlayer));
            dispatch(setPlayerStartDate(datePickerStartDate));
            dispatch(setPlayerEndDate(datePickerEndDate));
            dispatch(setPlayerCurrentPage(1));
          }}>
          Load
        </Button>
      </Stack>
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

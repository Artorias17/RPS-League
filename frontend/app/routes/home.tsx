import { Stack } from "@mui/material";
import type { Route } from "./+types/home";
import SectionHeader from "~/components/sectionHeader";
import { MatchCard, MatchCardLive } from "~/components/matchCard";
import { useStreamLiveGameResultsQuery } from "~/store/apiSlice";
import type { GameResult } from "~/store/types";
import Loading from "~/components/loading";
import Error from "~/components/error";
import dayjs from "dayjs";
import { withLeagueTitle } from "~/constants/meta";

export function meta({}: Route.MetaArgs) {
  return [
    { title: withLeagueTitle("Latest") },
    { name: "description", content: "Live stream RPS matches" },
  ];
}

export default function Home() {
  const {
    data: latestGameResults = [],
    isLoading,
    isError,
    error,
  } = useStreamLiveGameResultsQuery();

  const liveResult: GameResult | undefined = latestGameResults[0];
  const recent = latestGameResults.slice(1, 5);

  return (
    <>
      <SectionHeader
        title="Latest Game Results"
        subtitle="Streams top 5 results."
      />
      {isLoading ||
        (!liveResult && <Loading message="Waiting for new matches... " />)}
      {isError && (
        <Error message="Error Streaming Game Results. Please Refresh." />
      )}
      {!isError && !isLoading && (
        <Stack gap={2}>
          {liveResult && (
            <MatchCardLive
              key={liveResult.gameId}
              dateTime={dayjs.tz(liveResult.time)}
              playerA={liveResult.playerAName}
              moveA={liveResult.playerAMove}
              playerB={liveResult.playerBName}
              moveB={liveResult.playerBMove}
              winner={liveResult.result}
            />
          )}

          {recent.map((x) => (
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
      )}
    </>
  );
}

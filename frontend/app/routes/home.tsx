import { Stack } from "@mui/material";
import type { Route } from "./+types/home";
import SectionHeader from "~/components/sectionHeader";
import { MatchCard, MatchCardLive } from "~/components/matchCard";
import { Move } from "~/constants/moves";
import { LeaderboardCard } from "~/components/leaderboardCard";
import { useStreamLiveGameResultsQuery } from "~/store/apiSlice";
import { defaultPageSize } from "~/constants/pageSize";
import type { GameResult } from "~/store/types";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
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
  const recent = latestGameResults.slice(1);

  return (
    <>
      <SectionHeader title="Latest Game Results" />
      <Stack gap={2}>
        {liveResult && (
          <MatchCardLive
            dateTime={new Date(liveResult.time)}
            playerA={liveResult.playerAName}
            moveA={liveResult.playerAMove}
            playerB={liveResult.playerBName}
            moveB={liveResult.playerBMove}
            winner={liveResult.result}
          />
        )}

        {recent.map((x, index) => (
          <MatchCard
            key={index}
            dateTime={new Date(x.time)}
            playerA={x.playerAName}
            moveA={x.playerAMove}
            playerB={x.playerBName}
            moveB={x.playerBMove}
            winner={x.result}
          />
        ))}
      </Stack>
    </>
  );
}

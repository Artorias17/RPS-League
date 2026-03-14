import { Stack, Typography } from "@mui/material";
import type { Route } from "./+types/home";
import SectionHeader from "~/components/sectionHeader";
import { MatchCard, MatchCardLive } from "~/components/matchCard";
import { Move } from "~/constants/moves";
import { LeaderboardCard } from "~/components/leaderboardCard";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export default function Home() {
  return (
    <>
      <SectionHeader
        title="Latest Results"
        subtitle="Streaming live match results"
      />
      <Stack gap={2}>
        <MatchCardLive
          time="14:32"
          player1="ThunderFist"
          player2="IronPalm"
          throw1={Move.ROCK}
          throw2={Move.SCISSORS}
          winner="ThunderFist"
          isDraw={false}
        />
        <MatchCard
          time="14:32"
          player1="ThunderFist"
          player2="IronPalm"
          throw2={Move.ROCK}
          throw1={Move.SCISSORS}
          winner="IronPalm"
          isDraw={false}
        />
        <LeaderboardCard
          rank={1}
          player="ThunderFist"
          wins={42}
          losses={8}
          draws={3}
          matches={53}
        />
      </Stack>
    </>
  );
}

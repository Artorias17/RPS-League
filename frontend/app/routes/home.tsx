import { Box, Typography } from "@mui/material";
import { useState } from "react";
import { useStore } from "react-redux";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import type { Route } from "./+types/home";
import Arena from "~/components/arena";
import MatchRow from "~/components/matchRow";
import PageBody from "~/components/pageBody";
import Waiting from "~/components/waiting";
import { withLeagueTitle } from "~/constants/meta";
import type { RootState } from "~/store";
import { useStreamLiveGameResultsQuery } from "~/store/apiSlice";

export function meta({}: Route.MetaArgs) {
  return [
    { title: withLeagueTitle("Latest") },
    { name: "description", content: "Live stream RPS matches" },
  ];
}

export default function Home() {
  const { data } = useStreamLiveGameResultsQuery();
  const results = data?.results ?? [];

  const store = useStore<RootState>();

  const [lastShownGameId, setLastShownGameId] = useState(() => {
    const fought = results[0]?.gameId === store.getState().ui.lastShownGameId;
    return results[fought ? 0 : 1]?.gameId;
  });

  let start = results.findIndex((x) => x.gameId === lastShownGameId);
  if (start > 4 || (start === -1 && lastShownGameId)) start = 0;

  const matches = start === -1 ? [] : results.slice(start, start + 5);

  if (!results.length) return <Waiting lost={data?.lost ?? false} />;

  return (
    <>
      <Arena
        results={results}
        live={data!.connected}
        onResult={(match) => setLastShownGameId(match.gameId)}
      />
      <PageBody>
        <Typography variant="h2">Last five matches</Typography>
        <Typography sx={{ mt: "4px", mb: "20px" }}>
          Each match lands on top when it finishes.
        </Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <MotionConfig reducedMotion="user">
            <AnimatePresence initial={false}>
              {matches.map((match, i) => (
                <motion.div
                  key={match.gameId}
                  layout="position"
                  initial={{ y: "-130%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: "spring", duration: 0.6, bounce: 0.25 }}
                  style={{ position: "relative", zIndex: 5 - i }}
                >
                  <MatchRow match={match} />
                </motion.div>
              ))}
            </AnimatePresence>
          </MotionConfig>
        </Box>
      </PageBody>
    </>
  );
}

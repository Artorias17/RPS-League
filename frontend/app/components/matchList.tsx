import { Box, Typography } from "@mui/material";
import type { ComponentProps } from "react";
import MatchRow from "~/components/matchRow";
import { PageNavigation } from "~/components/pageNavigation";
import type { GameResult } from "~/store/types";

/** One page of matches with its page buttons, or a message if there are none. */
export default function MatchList({
  matches,
  emptyMessage,
  showDate,
  pagination,
}: {
  matches: GameResult[];
  emptyMessage: string;
  showDate?: boolean;
  pagination: ComponentProps<typeof PageNavigation>;
}) {
  if (!matches.length) {
    return <Typography className="py-8 text-center">{emptyMessage}</Typography>;
  }

  return (
    <>
      <Box className="flex flex-col gap-3">
        {matches.map((x, i) => (
          <MatchRow
            key={x.gameId}
            match={x}
            showDate={showDate}
            delay={`${(i % 10) * 0.06}s`}
          />
        ))}
      </Box>
      <PageNavigation {...pagination} />
    </>
  );
}

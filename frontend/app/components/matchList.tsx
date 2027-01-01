import { Stack, Typography } from "@mui/material";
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
    return (
      <Typography sx={{ py: 4, textAlign: "center" }}>
        {emptyMessage}
      </Typography>
    );
  }

  return (
    <>
      <Stack sx={{ gap: "12px" }}>
        {matches.map((x, i) => (
          <MatchRow
            key={x.gameId}
            match={x}
            showDate={showDate}
            delay={`${(i % 10) * 0.06}s`}
          />
        ))}
      </Stack>
      <PageNavigation {...pagination} />
    </>
  );
}

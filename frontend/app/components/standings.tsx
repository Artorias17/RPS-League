import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { calculateWinRate } from "~/constants/calculateWinRate";
import { PARTS } from "~/constants/leaderboard";
import type { Player } from "~/store/types";

/** The leaderboard table. */
export default function Standings({ players }: { players: Player[] }) {
  const most = Math.max(1, ...players.map((x) => x.matches));

  return (
    // Scrolls inside itself on narrow screens
    <TableContainer
      tabIndex={0}
      aria-label="Standings"
      className="rounded-3xl bg-white"
    >
      <Table className="min-w-[700px]">
        <TableHead>
          <TableRow>
            <TableCell width="8%">Rank</TableCell>
            <TableCell width="25%">Player</TableCell>
            <TableCell width="32%">Record</TableCell>
            {PARTS.map((x) => (
              <TableCell key={x.key} width="8%" align="right">
                {x.label}
              </TableCell>
            ))}
            <TableCell width="11%" align="right">
              Win rate
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody className="[&_tr:last-of-type>*]:border-b-0">
          {players.map((player, i) => (
            <TableRow key={player.name}>
              <TableCell className="font-display text-[24px]">
                {player.rank}
              </TableCell>
              <TableCell component="th" scope="row">
                {player.name}
              </TableCell>
              <TableCell aria-hidden>
                <div
                  className="flex h-5 overflow-hidden rounded-[10px]"
                  style={{
                    width: `${(player.matches / most) * 100}%`,
                    animation: `grow .8s cubic-bezier(.3,1.3,.5,1) ${i * 0.03}s backwards`,
                  }}
                >
                  {PARTS.map((x) => (
                    <div
                      key={x.key}
                      style={{
                        flex: `${player[x.key]} 1 0`,
                        background: x.color,
                      }}
                    />
                  ))}
                </div>
              </TableCell>
              {PARTS.map((x) => (
                <TableCell
                  key={x.key}
                  align="right"
                  className={x.key === "wins" ? "font-bold" : "font-medium"}
                >
                  {player[x.key]}
                </TableCell>
              ))}
              <TableCell align="right">
                {calculateWinRate(player.wins, player.matches)}%
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

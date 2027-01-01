import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { calculateWinRate } from "~/constants/calculateWinRate";
import { PARTS } from "~/constants/leaderboard";
import { colors, displayFont } from "~/constants/theme";
import type { Player } from "~/store/types";

/** The leaderboard table. */
export default function Standings({ players }: { players: Player[] }) {
  const most = Math.max(1, ...players.map((x) => x.matches));

  return (
    // Scrolls inside itself on narrow screens
    <TableContainer
      tabIndex={0}
      aria-label="Standings"
      sx={{ borderRadius: "24px", background: colors.white }}
    >
      <Table sx={{ minWidth: 700 }}>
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
        <TableBody sx={{ "& tr:last-of-type > *": { borderBottom: 0 } }}>
          {players.map((player, i) => (
            <TableRow key={player.name}>
              <TableCell sx={{ fontFamily: displayFont, fontSize: 24 }}>
                {player.rank}
              </TableCell>
              <TableCell component="th" scope="row">
                {player.name}
              </TableCell>
              <TableCell aria-hidden>
                <Box
                  sx={{
                    display: "flex",
                    height: 20,
                    borderRadius: "10px",
                    overflow: "hidden",
                    width: `${(player.matches / most) * 100}%`,
                    animation: `grow .8s cubic-bezier(.3,1.3,.5,1) ${i * 0.03}s backwards`,
                  }}
                >
                  {PARTS.map((x) => (
                    <Box
                      key={x.key}
                      sx={{
                        flex: `${player[x.key]} 1 0`,
                        background: x.color,
                      }}
                    />
                  ))}
                </Box>
              </TableCell>
              {PARTS.map((x) => (
                <TableCell
                  key={x.key}
                  align="right"
                  sx={{ fontWeight: x.key === "wins" ? 700 : 500 }}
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

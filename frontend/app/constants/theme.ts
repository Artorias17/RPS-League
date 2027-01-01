import { createTheme } from "@mui/material/styles";
import type {} from "@mui/x-date-pickers/themeAugmentation";
import { Move } from "./moves";

export const colors = {
  ink: "#231942",
  page: "#f1edff",
  violet: "#5b3fd6",
  violetDeep: "#4a30bd",
  lilac: "#bbadf0",
  gold: "#ffd02e",
  live: "#e0245e",
  white: "#ffffff",
};

export const moveColors = {
  [Move.ROCK]: { full: "#ff9142", pale: "#ffdfc8" },
  [Move.PAPER]: { full: "#4db5ff", pale: "#cde9ff" },
  [Move.SCISSORS]: { full: "#ff7aa8", pale: "#ffd6e4" },
};

export const displayFont = "'Bagel Fat One', sans-serif";
const bodyFont = "'Figtree Variable', sans-serif";

const focusRing = {
  outline: `4px solid ${colors.violet}`,
  outlineOffset: 3,
};

const field = {
  background: colors.white,
  color: colors.ink,
  borderRadius: 16,
  minHeight: 52,
  fontWeight: 700,
  fontSize: 17,
  "& fieldset": { border: 0 },
  "&.Mui-focused": focusRing,
};

const display = {
  fontFamily: displayFont,
  fontWeight: 400,
  lineHeight: 1.05,
};

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: colors.ink },
    secondary: { main: colors.violet },
    error: { main: colors.live },
    background: { default: colors.page, paper: colors.white },
    text: { primary: colors.ink, secondary: colors.ink },
    divider: colors.page,
  },
  typography: {
    fontFamily: bodyFont,
    h1: { ...display, fontSize: "clamp(40px, 7vw, 84px)" },
    h2: { ...display, fontSize: 34 },
    button: { textTransform: "none", fontWeight: 800, fontSize: 17 },
    body1: { fontSize: 16, fontWeight: 500 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        "a:focus-visible, button:focus-visible": focusRing,
        "@keyframes livedot": {
          "0%": { boxShadow: "0 0 0 0 rgba(224,36,94,.6)" },
          "80%, 100%": { boxShadow: "0 0 0 10px rgba(224,36,94,0)" },
        },
        "@keyframes bob": {
          "0%, 100%": { transform: "none" },
          "45%": { transform: "translateY(-22%) rotate(-7deg)" },
        },
        "@keyframes hop": {
          "0%, 60%, 100%": { transform: "none" },
          "70%": { transform: "scale(1.08,.88)" },
          "82%": { transform: "translateY(-22%) rotate(6deg)" },
          "92%": { transform: "scale(1.06,.92)" },
        },
        "@keyframes pop": {
          from: { transform: "scale(.6) rotate(-3deg)" },
        },
        "@keyframes shove": { from: { flexGrow: 1.3 } },
        "@keyframes grow": { from: { width: 0 } },
        "@keyframes rise": { from: { transform: "translateY(90%)" } },
        "@media (prefers-reduced-motion: reduce)": {
          "*": {
            animation: "none !important",
            transition: "none !important",
          },
        },
      },
    },
    MuiButton: {
      defaultProps: { variant: "contained", disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 999,
          minHeight: 52,
          paddingInline: 24,
          "&.Mui-disabled": {
            background: colors.ink,
            color: colors.white,
            opacity: 0.4,
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        // The label sits above its field instead of floating inside it
        root: {
          position: "static",
          transform: "none",
          maxWidth: "none",
          marginBottom: 6,
          fontSize: 15,
          fontWeight: 700,
          color: colors.ink,
          "&.Mui-focused, &.Mui-disabled": { color: colors.ink },
        },
      },
    },
    MuiOutlinedInput: { styleOverrides: { root: field } },
    MuiPickersOutlinedInput: {
      styleOverrides: { root: field },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: "14px 12px",
          borderBottom: `3px solid ${colors.page}`,
          fontSize: 18,
          fontWeight: 700,
          fontVariantNumeric: "tabular-nums",
          "&:first-child": { paddingLeft: 22 },
          "&:last-child": { paddingRight: 22 },
        },
        head: { fontSize: 15 },
      },
    },
  },
});

export default theme;

import { createTheme, responsiveFontSizes } from "@mui/material/styles";
import type {} from "@mui/x-date-pickers/themeAugmentation";
import { colors } from "./colors";

// Publishes every colour as a CSS variable, which app.css hands to Tailwind
declare module "@mui/material/styles" {
  interface CommonColors extends Record<keyof typeof colors, string> {}
}

const focusRing = {
  outline: `4px solid ${colors.violet}`,
  outlineOffset: 3,
};

const field = {
  background: colors.white,
  color: colors.ink,
  borderRadius: 16,
  fontWeight: 700,
  "& fieldset": { border: 0 },
  "&.Mui-focused": focusRing,
};

const display = {
  fontFamily: "'Bagel Fat One', sans-serif",
  fontWeight: 400,
  lineHeight: 1.05,
};

const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: "light",
    common: colors,
    primary: { main: colors.ink },
    secondary: { main: colors.violet },
    error: { main: colors.live },
    background: { default: colors.page, paper: colors.white },
    text: { primary: colors.ink, secondary: colors.ink },
    divider: colors.page,
  },
  typography: {
    fontFamily: "'Figtree Variable', sans-serif",
    h1: { ...display, fontSize: 84 },
    h2: { ...display, fontSize: 34 },
    button: { textTransform: "none", fontWeight: 800 },
    body1: { fontWeight: 500 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        "a:focus-visible, button:focus-visible": focusRing,
      },
    },
    MuiButton: {
      defaultProps: { variant: "contained", disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 999,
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
        root: {
          position: "static",
          transform: "none",
          maxWidth: "none",
          marginBottom: 6,
          fontWeight: 700,
          color: colors.ink,
          "&.Mui-focused, &.Mui-disabled": { color: colors.ink },
        },
      },
    },
    MuiOutlinedInput: { styleOverrides: { root: field } },
    MuiPickersOutlinedInput: { styleOverrides: { root: field } },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `3px solid ${colors.page}`,
          fontWeight: 700,
          fontVariantNumeric: "tabular-nums",
        },
      },
    },
  },
});

// factor 3 keeps the page titles at about 40px on phones
export default responsiveFontSizes(theme, { factor: 3, disableAlign: true });

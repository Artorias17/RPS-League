import { createTheme } from "@mui/material/styles";

const COLORS = {
  green: "#39e07b",
  blue: "#5ba4e5",
  pink: "#e05b8a",
  yellow: "#f5c842",
  darkBg: "#080a10",
  paperBg: "#12151e",
  cardBg: "#0c0e15",
  border: "#1e2535",
  borderHover: "#2b3550",
  textPrimary: "#ccd4e3",
  textSecondary: "#778",
  textMuted: "#445",
  textDark: "#446",
  draw: "#555",
};

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: COLORS.green },
    secondary: { main: COLORS.blue },
    error: { main: COLORS.pink },
    warning: { main: COLORS.yellow },
    background: {
      default: COLORS.darkBg,
      paper: COLORS.paperBg,
    },
    text: {
      primary: COLORS.textPrimary,
      secondary: COLORS.textSecondary,
    },
    divider: COLORS.border,
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: "'IBM Plex Mono', 'Courier New', monospace",
    h1: {
      fontFamily: "'Bebas Neue', sans-serif",
      letterSpacing: "0.08em",
      lineHeight: 1,
      color: COLORS.textPrimary,
    },
    h2: {
      fontWeight: 800,
      letterSpacing: "-0.02em",
      color: COLORS.textPrimary,
    },
    h3: {
      fontWeight: 700,
      fontSize: 18,
      color: COLORS.textSecondary,
      letterSpacing: "0.15em",
      textTransform: "uppercase",
    },
    button: {
      letterSpacing: "0.05em",
      textTransform: "none",
      fontWeight: 800,
      color: COLORS.textPrimary,
    },
    subtitle1: {
      fontSize: 13,
      color: COLORS.textDark,
    },
    body1: {
      fontSize: 14,
      color: COLORS.textPrimary,
    },
    body2: {
      fontSize: 12,
      color: COLORS.textSecondary,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        "*": { boxSizing: "border-box" },
        body: {
          margin: 0,
          backgroundColor: COLORS.darkBg,
          color: COLORS.textPrimary,
          fontFamily: "'IBM Plex Mono', 'Courier New', monospace",
          backgroundImage:
            "radial-gradient(circle at 10% 0%, rgba(57, 224, 123, 0.08) 0%, rgba(8, 10, 16, 0) 32%), radial-gradient(circle at 90% 10%, rgba(91, 164, 229, 0.08) 0%, rgba(8, 10, 16, 0) 35%)",
        },
        "::-webkit-scrollbar": {
          width: 6,
          backgroundColor: COLORS.cardBg,
        },
        "::-webkit-scrollbar-thumb": {
          backgroundColor: COLORS.border,
          borderRadius: 3,
        },
        "select:focus, input:focus": {
          outline: `1px solid ${COLORS.green}55 !important`,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          border: `1px solid ${COLORS.border}`,
          background: COLORS.paperBg,
          borderRadius: 12,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          background: COLORS.paperBg,
          borderRadius: 8,
          fontFamily: "inherit",
          color: COLORS.textPrimary,
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: COLORS.border,
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: COLORS.borderHover,
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: COLORS.green,
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 800,
          fontFamily: "inherit",
          color: COLORS.textPrimary,
          background: COLORS.cardBg,
          border: `1px solid ${COLORS.border}`,
          textTransform: "none",
          letterSpacing: "0.05em",
          transition: "background 0.2s, color 0.2s",
          "&:hover": {
            background: COLORS.paperBg,
            color: COLORS.green,
            borderColor: COLORS.green,
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          background: COLORS.cardBg,
          borderRadius: 12,
          border: `1px solid ${COLORS.border}`,
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: COLORS.border,
        },
      },
    },
  },
});

export default theme;

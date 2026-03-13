import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#39e07b",
    },
    secondary: {
      main: "#5ba4e5",
    },
    error: {
      main: "#e05b8a",
    },
    warning: {
      main: "#f5c842",
    },
    background: {
      default: "#080a10",
      paper: "#12151e",
    },
    text: {
      primary: "#ccd4e3",
      secondary: "#77839b",
    },
    divider: "#1e2535",
  },
  shape: {
    borderRadius: 10,
  },
  typography: {
    fontFamily: "'IBM Plex Mono', 'Courier New', monospace",
    h1: {
      fontFamily: "'Bebas Neue', sans-serif",
      letterSpacing: "0.08em",
      lineHeight: 1,
    },
    h2: {
      fontWeight: 800,
      letterSpacing: "-0.02em",
    },
    button: {
      letterSpacing: "0.05em",
      textTransform: "none",
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        "*": {
          boxSizing: "border-box",
        },
        body: {
          margin: 0,
          backgroundColor: "#080a10",
          color: "#ccd4e3",
          backgroundImage:
            "radial-gradient(circle at 10% 0%, rgba(57, 224, 123, 0.08) 0%, rgba(8, 10, 16, 0) 32%), radial-gradient(circle at 90% 10%, rgba(91, 164, 229, 0.08) 0%, rgba(8, 10, 16, 0) 35%)",
        },
        "::-webkit-scrollbar": {
          width: 6,
          backgroundColor: "#0c0e15",
        },
        "::-webkit-scrollbar-thumb": {
          backgroundColor: "#1e2535",
          borderRadius: 3,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          border: "1px solid #1e2535",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#1e2535",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#2b3550",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#39e07b",
          },
        },
      },
    },
  },
});

export default theme;

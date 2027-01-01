import { Box, CssBaseline, Stack } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import { Links, Meta, Scripts, ScrollRestoration } from "react-router";
import theme from "../constants/theme";
import Navbar from "./navbar";
import Footer from "./footer";

export default function Layout({
  children,
  hideNav = false,
}: {
  children: React.ReactNode;
  hideNav?: boolean;
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <Stack
            sx={{
              minHeight: "100dvh",
            }}
          >
            {!hideNav && <Navbar />}
            <Box
              component="main"
              sx={{
                flex: 1,
              }}
            >
              {children}
            </Box>
            <Footer sx={{ p: "12px 20px 28px" }} />
          </Stack>
        </ThemeProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

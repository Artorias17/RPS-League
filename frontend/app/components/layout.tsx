import { MotionConfig } from "motion/react";
import { Box, CssBaseline, GlobalStyles } from "@mui/material";
import { StyledEngineProvider, ThemeProvider } from "@mui/material/styles";
import { Links, Meta, Scripts, ScrollRestoration } from "react-router";
import theme from "../constants/theme";
import Navbar from "./navbar";
import Footer from "./footer";
import RefreshButton from "./refreshButton";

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
        <style>{"@layer theme, base, mui, components, utilities;"}</style>
        <Links />
      </head>
      <body>
        <StyledEngineProvider enableCssLayer>
          <GlobalStyles styles="@layer theme, base, mui, components, utilities;" />
          <ThemeProvider theme={theme}>
            <CssBaseline />
            {/* Stops movement for people who have asked their system for less */}
            <MotionConfig reducedMotion="user">
              <Box className="flex min-h-dvh flex-col">
                {!hideNav && <Navbar />}
                <Box component="main" className="flex-1">
                  {children}
                </Box>
                <Footer className="px-5 pt-3 pb-7" />
                {!hideNav && <RefreshButton />}
              </Box>
            </MotionConfig>
          </ThemeProvider>
        </StyledEngineProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

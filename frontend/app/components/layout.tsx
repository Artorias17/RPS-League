import { Box, Container, CssBaseline, Stack } from "@mui/material";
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
          <CssBaseline enableColorScheme />
          <Stack minHeight="100dvh">
            {!hideNav && (
              <Box
                sx={{
                  backdropFilter: "blur(20px)",
                  position: "sticky",
                  top: 0,
                  zIndex: 1,
                }}>
                <Navbar />
              </Box>
            )}
            <Container maxWidth="lg" sx={{ flex: 1, my: 4 }}>
              {children}
            </Container>
            <Footer mx="auto" my={2} alignItems="center" />
          </Stack>
        </ThemeProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

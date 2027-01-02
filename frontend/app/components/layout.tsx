import { CssBaseline } from "@mui/material";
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
        <Links />
      </head>
      <body>
        <StyledEngineProvider enableCssLayer>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <div className="flex min-h-dvh flex-col">
              {!hideNav && <Navbar />}
              <main className="flex-1">{children}</main>
              <Footer className="px-5 pt-3 pb-7" />
              {!hideNav && <RefreshButton />}
            </div>
          </ThemeProvider>
        </StyledEngineProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

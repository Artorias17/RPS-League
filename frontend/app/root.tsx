import { Box } from "@mui/material";
import { isRouteErrorResponse, Outlet } from "react-router";
import "@fontsource/bagel-fat-one";
import "@fontsource-variable/figtree";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import type { Route } from "./+types/root";
import "./app.css";
import Layout from "./components/layout";
import { Provider } from "react-redux";
import { store } from "./store";

import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.tz.setDefault("UTC");

export const links: Route.LinksFunction = () => [
  {
    rel: "icon",
    type: "image/svg+xml",
    href: "/favicon.svg",
  },
];

// Varies how players look in the arena from one deployment to another
export function loader() {
  return { lookSeed: process.env.CHARACTER_LOOK_SEED ?? "" };
}

export default function App() {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} dateLibInstance={dayjs.tz}>
      <Provider store={store}>
        <Layout>
          <Outlet />
        </Layout>
      </Provider>
    </LocalizationProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <Box component="main" className="container mx-auto p-4 pt-16">
      <Box component="h1">{message}</Box>
      <Box component="p">{details}</Box>
      {stack && (
        <Box component="pre" className="w-full overflow-x-auto p-4">
          <Box component="code">{stack}</Box>
        </Box>
      )}
    </Box>
  );
}

import { Box, Button } from "@mui/material";
import { useLocation } from "react-router";
import { useAppDispatch, useAppSelector } from "~/store";
import { api } from "~/store/apiSlice";
import { setHasNewResults } from "~/store/uiSlice";

/** Offers to reload the lists once the backend has synced again. */
export default function RefreshButton() {
  const dispatch = useAppDispatch();
  const hasNewResults = useAppSelector((state) => state.ui.hasNewResults);
  // The home page is live already
  const isHome = useLocation().pathname === "/";

  return (
    // Floats, so nothing on the page moves when it appears
    <Box
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-10 text-center"
    >
      {hasNewResults && !isHome && (
        <Button
          variant="contained"
          className="pointer-events-auto min-h-11 px-5 text-base shadow-lg"
          onClick={() => {
            dispatch(setHasNewResults(false));
            dispatch(api.util.invalidateTags(["Matches"]));
          }}
        >
          New results · Refresh
        </Button>
      )}
    </Box>
  );
}

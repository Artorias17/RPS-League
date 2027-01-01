import { Button, Stack, Typography } from "@mui/material";

interface PageNavigationProps {
  currentPage: number;
  /** How many pages have been fetched so far */
  loadedPages: number;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => Promise<unknown>;
  onPageChange: (page: number) => void;
}

export function PageNavigation({
  currentPage,
  loadedPages,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  onPageChange,
}: PageNavigationProps) {
  const next = async () => {
    if (currentPage === loadedPages) await fetchNextPage();
    onPageChange(currentPage + 1);
  };

  return (
    <Stack
      direction="row"
      sx={{
        justifyContent: "center",
        alignItems: "center",
        gap: "18px",
        mt: "28px",
      }}
    >
      <Button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        Previous
      </Button>
      <Typography sx={{ fontSize: 17, fontWeight: 700 }}>
        Page {currentPage}
      </Typography>
      <Button
        onClick={next}
        disabled={
          isFetchingNextPage || (currentPage === loadedPages && !hasNextPage)
        }
        loading={isFetchingNextPage}
      >
        Next
      </Button>
    </Stack>
  );
}

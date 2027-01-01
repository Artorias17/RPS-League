import { Button, Typography } from "@mui/material";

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
    <div className="mt-7 flex items-center justify-center gap-[18px]">
      <Button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        Previous
      </Button>
      <Typography className="text-[17px] font-bold">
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
    </div>
  );
}

import { Stack, IconButton, Typography } from "@mui/material";
import { ArrowLeftIcon, ArrowRightIcon } from "@mui/x-date-pickers";

interface PageNavigationProps {
  currentPage: number;
  dataPagesLength: number;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onPrev: () => void;
  onNext: () => void | Promise<void>;
}

export function PageNavigation({
  currentPage,
  dataPagesLength,
  hasNextPage,
  isFetchingNextPage,
  onPrev,
  onNext,
}: PageNavigationProps) {
  return (
    <Stack
      direction="row"
      justifyContent="center"
      alignItems="center"
      gap={2}
      mt={4}>
      <IconButton onClick={onPrev} disabled={currentPage === 1}>
        <ArrowLeftIcon />
      </IconButton>
      <Typography>{currentPage}</Typography>
      <IconButton
        onClick={onNext}
        disabled={
          isFetchingNextPage ||
          (currentPage === dataPagesLength && !hasNextPage)
        }
        loading={isFetchingNextPage}>
        <ArrowRightIcon />
      </IconButton>
    </Stack>
  );
}

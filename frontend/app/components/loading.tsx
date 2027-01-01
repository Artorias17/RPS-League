import { Skeleton } from "@mui/material";

/** Grey blocks where the content is about to be: stat cards (Player), then rows. */
export default function Loading({
  rows = 5,
  height = 88,
  cards = false,
}: {
  rows?: number;
  height?: number;
  cards?: boolean;
}) {
  return (
    <div role="status" aria-label="Loading" className="flex flex-col gap-3">
      {cards && (
        <div className="mb-7 flex flex-wrap gap-5">
          {[0, 1].map((i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={360}
              className="flex-[1_1_300px] rounded-[28px]"
            />
          ))}
        </div>
      )}
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton
          key={i}
          variant="rounded"
          height={height}
          className="rounded-3xl"
        />
      ))}
    </div>
  );
}

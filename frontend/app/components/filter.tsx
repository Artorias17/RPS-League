import { Button, Stack } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs, { type Dayjs } from "dayjs";
import { dateFormat } from "~/constants/dayjsFormats";
import { useGetMetaDataQuery } from "~/store/apiSlice";

/** A date field limited to the days there are matches for. */
export function DateField({
  label,
  value,
  min,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  onChange: (date: Dayjs) => void;
}) {
  const { data } = useGetMetaDataQuery();
  const earliest = min ?? data?.earliestTime;
  const minDate =
    earliest === undefined ? undefined : dayjs.tz(earliest).startOf("day");
  const maxDate = dayjs.tz().endOf("day");

  return (
    <DatePicker
      label={label}
      format={dateFormat}
      value={dayjs.tz(value)}
      minDate={minDate}
      maxDate={maxDate}
      // Half-typed and out of range dates are not loaded
      onChange={(x) => {
        if (!x?.isValid() || x.year() < 2000 || x.isAfter(maxDate)) return;
        if (minDate && x.isBefore(minDate)) return;
        onChange(x);
      }}
      sx={{ width: 220 }}
    />
  );
}

/** One date, or a from and to pair. Every change applies at once. */
export function DateRange({
  startDate,
  endDate,
  isSingleDay,
  onChange,
}: {
  startDate: number;
  endDate: number;
  isSingleDay: boolean;
  onChange: (range: {
    startDate: number;
    endDate: number;
    isSingleDay: boolean;
  }) => void;
}) {
  const endOfDay = (x: number | Dayjs) => dayjs.tz(x).endOf("day").valueOf();

  return (
    <Stack
      direction="row"
      sx={{
        flexWrap: "wrap",
        alignItems: "flex-end",
        gap: "12px 16px",
      }}
    >
      <DateField
        label={isSingleDay ? "Date" : "From"}
        value={startDate}
        onChange={(x) =>
          onChange({
            startDate: x.startOf("day").valueOf(),
            endDate: isSingleDay ? endOfDay(x) : Math.max(endDate, endOfDay(x)),
            isSingleDay,
          })
        }
      />
      {!isSingleDay && (
        <DateField
          label="To"
          value={endDate}
          min={startDate}
          onChange={(x) =>
            onChange({ startDate, endDate: endOfDay(x), isSingleDay })
          }
        />
      )}
      <Button
        onClick={() =>
          onChange({
            startDate,
            endDate: endOfDay(startDate),
            isSingleDay: !isSingleDay,
          })
        }
      >
        {isSingleDay ? "Pick a date range" : "Show one day"}
      </Button>
    </Stack>
  );
}

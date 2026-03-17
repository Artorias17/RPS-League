import {
  Autocomplete,
  Box,
  Button,
  FormControlLabel,
  FormGroup,
  Stack,
  Switch,
  TextField,
  type FormGroupProps,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs, { Dayjs } from "dayjs";
import { useState, useEffect } from "react";
import { dateFormat } from "~/constants/dayjsFormats";
import { useGetMetaDataQuery } from "~/store/apiSlice";

export interface FilterFormProps {
  // Autocomplete
  showAutocomplete?: boolean;
  autocompleteOptions?: string[];
  autocompleteValue?: string;
  autocompleteLabel?: string;
  autocompleteDisabled?: boolean;
  autocompleteLoading?: boolean;
  // Dates
  startDate: number;
  showEndDate: boolean;
  endDate?: number;
  disableEndDate?: boolean;
  // Load
  onLoadClick: (x: {
    autocompleteValue: string;
    startDate: number;
    endDate: number;
    isSingleDay: boolean;
  }) => void;
  loadDisabled?: boolean;
  loadLoading?: boolean;
}

export function FilterForm({
  showAutocomplete = false,
  autocompleteOptions = [],
  autocompleteValue = "",
  autocompleteLabel = "",
  autocompleteDisabled = false,
  autocompleteLoading = false,
  startDate,
  showEndDate = true,
  endDate,
  disableEndDate = true,
  onLoadClick,
  loadDisabled = false,
  loadLoading = false,
}: FilterFormProps & FormGroupProps) {
  const [autoCompleteValue, setAutoCompletePlayer] =
    useState(autocompleteValue);

  const [datePickerStartDate, setDatePickerStartDate] = useState(
    dayjs.tz(startDate),
  );
  const [datePickerEndDate, setDatePickerEndDate] = useState(dayjs.tz(endDate));

  const [isSingleDayMode, setIsSingleDayMode] = useState(disableEndDate);

  const { data } = useGetMetaDataQuery();

  return (
    <Box>
      <FormGroup>
        <Stack direction="row" gap={3} width="100%">
          {showAutocomplete && (
            <Autocomplete
              disablePortal
              options={autocompleteOptions}
              disabled={autocompleteDisabled}
              loading={autocompleteLoading}
              value={autoCompleteValue}
              onChange={(_, value) => setAutoCompletePlayer(value ?? "")}
              sx={{ width: 300 }}
              renderInput={(params) => (
                <TextField {...params} label={autocompleteLabel} />
              )}
            />
          )}
          <DatePicker
            format={dateFormat}
            value={datePickerStartDate}
            minDate={data && dayjs.tz(data.earliestTime)}
            maxDate={datePickerEndDate}
            onChange={(x) => x && setDatePickerStartDate(x.startOf("day"))}
          />
          {showEndDate && (
            <>
              <DatePicker
                format={dateFormat}
                disabled={isSingleDayMode}
                value={datePickerEndDate}
                minDate={datePickerStartDate}
                maxDate={data && dayjs.tz(data.latestTime)}
                onChange={(x) => x && setDatePickerEndDate(x.endOf("day"))}
              />
              <FormControlLabel
                label="Single Day"
                labelPlacement="start"
                control={
                  <Switch
                    checked={isSingleDayMode}
                    onChange={(_, checked) => {
                      setIsSingleDayMode(checked);
                      if (checked) {
                        setDatePickerEndDate(datePickerStartDate.endOf("day"));
                      }
                    }}
                  />
                }
              />
            </>
          )}
          <Button
            variant="outlined"
            sx={{ px: 4 }}
            disabled={loadDisabled}
            loading={loadLoading}
            onClick={() => {
              console.log("sdsd");
              onLoadClick({
                autocompleteValue: autoCompleteValue,
                startDate: datePickerStartDate.valueOf(),
                endDate: datePickerEndDate.valueOf(),
                isSingleDay: isSingleDayMode,
              });
            }}>
            Load
          </Button>
        </Stack>
      </FormGroup>
    </Box>
  );
}

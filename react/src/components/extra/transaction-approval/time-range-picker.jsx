import * as React from "react";
import { Popover, PopoverTrigger, PopoverContent } from "@ui/popover";
import { Button } from "@ui/button";
import { ScrollArea } from "@ui/scroll-area";
import { Input } from "@ui/input";

export function TimeRangePicker({ value, onChange, disabled }) {
  const [timeRange, setTimeRange] = React.useState(
    value || { from: "08:00 AM", to: "05:00 PM" }
  );

  const parseTime = (time) => {
    const [hourMinute, period] = time.split(" ");
    let [hour, minute] = hourMinute.split(":").map(Number);
    if (period === "PM" && hour !== 12) hour += 12;
    if (period === "AM" && hour === 12) hour = 0;
    return hour * 60 + minute;
  };

  const handleTimeChange = (type, newTime) => {
    const isValidTime = /^(0[1-9]|1[0-2]):([0-5]\d) (AM|PM)$/.test(newTime);
    if (isValidTime || newTime === "") {
      const updatedRange = { ...timeRange, [type]: newTime };
      if (parseTime(updatedRange.from) < parseTime(updatedRange.to)) {
        setTimeRange(updatedRange);
        onChange?.(updatedRange);
      }
    }
  };

  const generateTimeOptions = (type) => {
    const times = [];
    for (let hour = 1; hour <= 12; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        times.push(`${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")} AM`);
        times.push(`${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")} PM`);
      }
    }
    return (
      <ScrollArea className="h-48 overflow-y-auto w-full">
        <div className="grid grid-cols-2 gap-2 p-1">
          {times.map((time) => (
            <Button
              key={`${type}-${time}`}
              onClick={() => handleTimeChange(type, time)}
              className="text-sm px-2 py-1 w-full truncate"
              variant="ghost"
            >
              {time}
            </Button>
          ))}
        </div>
      </ScrollArea>
    );
  };

  return (
    <div className="flex gap-2 items-center">
      {/* Start Time Input + Picker */}
      <Popover>
        <PopoverTrigger asChild>
          <div className="relative">
            <Input
              type="text"
              value={timeRange.from}
              onChange={(e) => handleTimeChange("from", e.target.value)}
              className="w-[100px] text-center truncate"
              disabled={disabled}
            />
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-40 p-2" align="start">
          {generateTimeOptions("from")}
        </PopoverContent>
      </Popover>

      <span className="text-gray-500">to</span>

      {/* End Time Input + Picker */}
      <Popover>
        <PopoverTrigger asChild>
          <div className="relative">
            <Input
              type="text"
              value={timeRange.to}
              onChange={(e) => handleTimeChange("to", e.target.value)}
              className="w-[100px] text-center truncate"
              disabled={disabled}
            />
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-40 p-2" align="start">
          {generateTimeOptions("to")}
        </PopoverContent>
      </Popover>
    </div>
  );
}

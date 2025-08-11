import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { XCircle } from "lucide-react";
import moment from "moment";
import { useEffect, useMemo, useState } from "react";
const getStatusStyle = (status) => {
  switch (status) {
    case "Active":
      return "border-green-600";
    case "Away":
    case "Idle":
    case "Waiting":
      return "border-yellow-400";
    default:
      return "border-gray-300";
  }
};
export function BarTableView({ setPage, shiftData = [] }) {
  const [selectedYear, setSelectedYear] = useState(moment().year().toString());

  // Get all valid years from shift data
  const years = useMemo(() => {
    const yearSet = new Set();
    if (!Array.isArray(shiftData)) return [];
    shiftData.forEach((user) => {
      user.shifts?.forEach((s) => {
        const fromYear = moment(s.valid_from).year();
        const toYear = moment(s.valid_to).year();
        for (let y = fromYear; y <= toYear; y++) {
          yearSet.add(y.toString());
        }
      });
    });
    return Array.from(yearSet).sort();
  }, [shiftData]);

  // Filter only shifts in selected year
  const filteredShiftData = useMemo(() => {
    if (!Array.isArray(shiftData)) return [];

    return shiftData.map((user) => ({
      ...user,
      shifts: user.shifts?.filter(
        (s) =>
          moment(s.valid_from).year().toString() === selectedYear ||
          moment(s.valid_to).year().toString() === selectedYear
      ),
    }));
  }, [shiftData, selectedYear]);

  const allDates = filteredShiftData.flatMap(
    (user) => user.shifts?.map((s) => [s.valid_from, s.valid_to]).flat() || []
  );

  const timelineStart = moment
    .min(allDates.map((d) => moment(d)))
    .startOf("month");
  const timelineEnd = moment.max(allDates.map((d) => moment(d))).endOf("month");

  const months = [];
  const current = moment(timelineStart);
  while (current.isSameOrBefore(timelineEnd, "month")) {
    months.push({
      label: current.format("MMMM YYYY"),
      days: current.daysInMonth(),
      start: current.clone().startOf("month"),
    });
    current.add(1, "month");
  }

  const totalDays = timelineEnd.diff(timelineStart, "days") + 1;
  const getBarStyle = (start, end) => {
    const shiftStart = moment(start);
    const shiftEnd = moment(end);
    const offsetStart = Math.max(0, shiftStart.diff(timelineStart, "days"));
    const offsetEnd = Math.min(
      totalDays,
      shiftEnd.diff(timelineStart, "days") + 1
    );
    const leftPercent = (offsetStart / totalDays) * 100;
    const widthPercent = ((offsetEnd - offsetStart) / totalDays) * 100;
    return { left: `${leftPercent}%`, width: `${widthPercent}%` };
  };

  const tableWidth = months.length * 150 + 200;
  if (!shiftData || shiftData.length === 0 || !Array.isArray(shiftData)) {
    return (
      <div className="flex flex-row justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          <XCircle
            onClick={() => setPage({ view: "1" })}
            className="text-gray-500 hover:text-red-500 cursor-pointer"
            size={20}
          />
          <span className="text-lg font-bold">Shift View</span>
        </div>
      </div>
    );
  }
  return (
    <>
      <div className="flex flex-row justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          <XCircle
            onClick={() => setPage({ view: "1" })}
            className="text-gray-500 hover:text-red-500 cursor-pointer"
            size={20}
          />
          <span className="text-lg font-bold">Shift View</span>
        </div>

        {/* 🔽 Year Selector */}
        <div className="w-[150px]">
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger>
              <SelectValue placeholder="Select Year" />
            </SelectTrigger>
            <SelectContent>
              {years.map((year) => (
                <SelectItem key={year} value={year}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {/* <div className="w-full h-[80vh] overflow-auto border rounded-lg"> */}
      <div className="grid gap-2 md:grid-cols-1 lg:grid-cols-1 sm:grid-cols-1">
        {/* <Card className="w-full h-full p-5">
            <CardContent> */}
        <Card className="w-full h-full p-5">
          <CardContent className="w-full overflow-x-auto">
            <div className="min-w-full overflow-auto rounded-lg">
              <div
                className="min-w-[1000px]"
                style={{ minWidth: `${tableWidth}px` }}
              >
                {/* Header */}
                <div className="flex border-b bg-gray-100 text-sm font-semibold">
                  <div className="w-[200px] min-w-[200px] max-w-[200px] p-2 border-r shrink-0">
                    User
                  </div>
                  <div className="flex">
                    {months.map((month) => (
                      <div
                        key={month.label}
                        className="border-r last:border-r-0 text-center"
                        style={{
                          width: "150px",
                          minWidth: "150px",
                          maxWidth: "150px",
                        }}
                      >
                        <div className="p-2">{month.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Rows */}
                {filteredShiftData.map((user, idx) => (
                  <div
                    key={idx}
                    className="flex relative border-b h-12 items-center"
                  >
                    <div className="w-[200px] px-2 border-r text-sm shrink-0">
                      <div className="flex space-x-2 ml-1 items-center">
                        <div className={`avatar ${user.status.toLowerCase()}`}>
                          <Avatar
                            className={`h-10 w-10 border-2 ${getStatusStyle(
                              user.status
                            )}`}
                          >
                            <AvatarImage
                              src={`data:image/png;base64,${user.img}`}
                              alt="Base64 Image"
                            />
                            <AvatarFallback className="font-semi-bold">
                              {`${user.firstName[0]}${user.lastName[0]}`}
                            </AvatarFallback>
                          </Avatar>
                        </div>
                        <span className="max-w-[500px] truncate font-medium">
                          {user.name}
                        </span>
                      </div>
                    </div>
                    <div
                      className="relative h-full"
                      style={{ minWidth: `${months.length * 150}px` }}
                    >
                      {user.shifts?.map((shift, sIdx) => {
                        const style = getBarStyle(
                          shift.valid_from,
                          shift.valid_to
                        );
                        return (
                          <div
                            key={sIdx}
                            className="absolute top-2 h-8 bg-blue-500 text-white text-xs rounded-lg px-2 flex items-center shadow"
                            style={style}
                            title={`${shift.valid_from} → ${shift.valid_to}`}
                          >
                            {moment(shift.valid_from).format("MMM D")} -{" "}
                            {moment(shift.valid_to).format("MMM D")}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>{" "}
    </>
  );
}

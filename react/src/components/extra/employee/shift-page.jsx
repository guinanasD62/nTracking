import * as React from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Card, CardContent, CardTitle } from "../../../components/ui/card";
import { Label } from "../../../components/ui/label";
import { DatePicker } from "../transaction-approval/date-picker";
import { TimeRangeSPicker } from "./time-range,spicker";
import { Input } from "../../../components/ui/input";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CalendarIcon, ChevronLeft, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@ui/table";
import { Calendar } from "@/components/ui/calendar";

import { cn } from "@/lib/utils";
import moment from "moment";
import { DateShiftPicker } from "./date-picker-shifts";
import axiosClient from "@/lib/axios-client";
import { useStateContext } from "@/context/ContextProvider";
import { toast } from "sonner";
import { useEffect } from "react";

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
export function ShiftPage({ setPage, page, reload }) {
  const { user } = useStateContext();
  const [disabledDate, setDisabledDate] = useState(false);

  const [dateRange, setDateRange] = useState({
    from: moment().toDate(),
    to: moment().add(10, "days").toDate(),
  });

  const [shiftType, setShiftType] = useState("");
  const [timeRange, setTimeRange] = useState("");
  const [duration, setDuration] = useState(0);
  const [shifts, setShifts] = useState([]);

  const getCurrentTimeRange = () => ({
    from: moment().format("hh:00 A"),
    to: moment().add(1, "hour").format("hh:00 A"),
  });

  const [saving, setSaving] = useState(false);
  const generateShift = async () => {
    console.log(dateRange.from);
    console.log(dateRange.to);

    if (!dateRange.from || !dateRange.to || !duration) {
      // alert("Please fill in all fields.");
      return;
    }

    let shiftsArray = [];
    let currentDate = moment(dateRange.from);

    while (currentDate.isSameOrBefore(moment(dateRange.to), "day")) {
      let startTime = moment(
        `${currentDate.format("YYYY-MM-DD")} ${timeRange}`,
        "YYYY-MM-DD HH:mm"
      );
      let endTime = startTime.clone().add(duration, "hours");

      shiftsArray.push({
        id: currentDate.format("YYYYMMDD"), // Unique ID
        type: shiftType,
        fromDate: currentDate.toDate(),
        toDate: endTime.isSame(startTime, "day")
          ? currentDate.toDate()
          : moment(currentDate).add(1, "day").toDate(),
        startTime: startTime.format("HH:mm"),
        endTime: endTime.format("HH:mm"),
      });

      currentDate.add(1, "day");
    }
    console.log(shiftsArray);

    setShifts(shiftsArray);
  };

  const submitShifts = async () => {
    if (saving) {
      toast("Please wait...", {
        description: "Some query is on going. please wait.",
        action: {
          label: "Close",
          onClick: () => console.log("Close"),
        },
      });
    }
    if (!saving) {
      setSaving(true);
      try {
        const schedules = shifts.map((shift) => ({
          date_from: shift.fromDate,
          date_to: shift.toDate,
          start_time: shift.startTime,
          end_time: shift.endTime,
        }));

        // let endTime = timeRange.clone().add(duration, "hours");
        let startTime = moment(timeRange, "HH:mm"); // make sure this is a moment object
        let endTime = startTime.clone().add(duration, "hours");
        const scheduleInfo = {
          user_id: page.selected.id,
          // valid_from: dateRange.from,
          // valid_to: dateRange.to,
          valid_from: moment(dateRange.from).format("YYYY-MM-DD"), // ⬅ Format here
          valid_to: moment(dateRange.to).format("YYYY-MM-DD"), // ⬅ And here
          start_time: startTime.format("HH:mm"),
          end_time: endTime.format("HH:mm"),
          type: shiftType,
          duration: duration,
          added_by: user.id,
          schedules: schedules.map((s) => ({
            date_from: moment(s.date_from || s.fromDate).format("YYYY-MM-DD"),
            date_to: moment(s.date_to || s.toDate).format("YYYY-MM-DD"),
            start_time: s.start_time || s.startTime,
            end_time: s.end_time || s.endTime,
          })),
        };

        console.log("schdeuleInfo: ", scheduleInfo);

        // const { data } = await axiosClient.post(`/addshift`, scheduleInfo);
        // if (data) {
        //   console.log(`data: `, data);
        //   setBtnType("btnGen");
        // } else {
        //   console.error(`errror: `);
        // }

        const promise = () =>
          new Promise((resolve, reject) => {
            axiosClient.post("/addshift", scheduleInfo).then(
              (resp) => resolve(resp),
              (err) => reject(err)
            );
          });

        toast.promise(promise, {
          loading: "Applying changes...",
          success: (resp) => {
            setSaving(false);
            setShiftType("");
            setTimeRange("");
            setDuration(0);
            setShifts([]);
            reload();
            return `${JSON.stringify(resp.data.message)}`;
          },
          error: (err) => {
            setSaving(false);
            console.log("Error:", err);
            return `Error: ${err.response.data.message}`;
          },
          action: {
            label: "Close",
            onClick: () => console.log("Shift has been created"),
          },
        });
      } catch (error) {
        setSaving(false);
        console.error(`Error saving data: `, error.response.data);
      }
    }
  };

  function handleShiftTypeChange(newShiftType) {
    console.log("Selected Shift Type:", newShiftType); // Optional: for debugging or logging
    setShiftType(newShiftType); // Update the state with the new shift type

    switch (newShiftType) {
      case "Shift1":
        setTimeRange("06:00"); // 6 AM
        setDuration(8);
        break;
      case "Shift2":
        setTimeRange("14:00"); // 2 PM
        setDuration(8);
        break;
      case "Shift3":
        setTimeRange("22:00"); // 10 PM
        setDuration(8);
        break;
      case "Mid Shift":
        setTimeRange("10:00"); // 10 AM
        setDuration(8);
        break;
      case "Open Shift":
        setTimeRange("12:00"); // 12 PM
        setDuration(23.99);
        break;
      default:
        setTimeRange(""); // Reset to empty when no valid shift type is selected
        setDuration(0);
    }
  }

  useEffect(() => {
    const debounce = setTimeout(() => {
      if (
        dateRange.from &&
        dateRange.to &&
        duration &&
        timeRange &&
        shiftType
      ) {
        generateShift();
      }
    }, 300); // debounce delay (milliseconds)

    return () => clearTimeout(debounce); // cleanup on each re-render
  }, [dateRange.from, dateRange.to, duration, timeRange, shiftType]);

  const updateShift = (id, field, value) => {
    setShifts((prevShifts) =>
      prevShifts.map((shift) =>
        shift.id === id
          ? {
              ...shift,
              [field]: value,
              endTime:
                field === "startTime"
                  ? moment(value, "HH:mm")
                      .add(duration, "hours")
                      .format("HH:mm")
                  : shift.endTime,
            }
          : shift
      )
    );
  };

  // Function to delete a shift
  const deleteShift = (id) => {
    setShifts((prevShifts) => prevShifts.filter((shift) => shift.id !== id));
  };

  const [view, setView] = useState("1");

  return (
    <>
      <>
        <div className="flex space-x-2 ml-4 items-center">
          <div className="flex flex-row justify-between w-full">
            <div>
              <div className="flex flex-row items-center">
                <ChevronLeft
                  className="cursor-pointer"
                  onClick={() => {
                    setShiftType("");
                    setTimeRange("");
                    setDuration(0);
                    setShifts([]);
                    setPage({ view: "1", selected: null });
                  }}
                />
                {page.selected && (
                  <>
                    <div className="flex space-x-2 ml-4 items-center">
                      <Avatar
                        className={`h-10 w-10 border-2 ${getStatusStyle(
                          page.selected.status
                        )}`}
                      >
                        <AvatarImage
                          src={`data:image/png;base64,${page.selected.img}`}
                          alt="Base64 Image"
                        />
                        <AvatarFallback className="font-semi-bold">
                          {`${page.selected.firstName[0]}${page.selected.lastName[0]}`}
                        </AvatarFallback>
                      </Avatar>
                    </div>

                    <span className="max-w-[500px] truncate font-medium pl-3">
                      {page.selected.name}
                    </span>
                  </>
                )}
              </div>
            </div>
            {view === "1" ? (
              <>
                <Button onClick={() => setView("2")}>Show Shifts</Button>
              </>
            ) : (
              <>
                <Button onClick={() => setView("1")}>Go Back</Button>
              </>
            )}
          </div>
        </div>
        {view === "1" ? (
          <>
            {" "}
            <Card className="h-full p-5">
              {/* Shift Selection Inputs */}
              {/* <div className="w-full flex justify-end bg-green-600 text-green-700">
            <Button onClick={submitShifts}>Save</Button>
          </div> */}
              <div className="flex flex-row w-full justify-center items-center gap-3 py-4">
                <div>
                  <Label className="font-bold">Valid From</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-[300px] flex justify-center text-left font-normal",
                          !dateRange.from && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {/* {date ? format(date, "PPP") : <span>Pick a date</span>} */}
                        <>
                          {dateRange.from ? (
                            moment(dateRange.from).format("MMM DD, YYYY")
                          ) : (
                            <span>Pick a date</span>
                          )}
                        </>
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={{ from: dateRange.from }}
                        onSelect={(date) => {
                          setDateRange({ ...dateRange, from: date });
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div>
                  <Label className="font-bold">Valid To</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-[300px] flex justify-center text-left font-normal",
                          !dateRange.to && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {/* {date ? format(date, "PPP") : <span>Pick a date</span>} */}
                        <>
                          {dateRange.to ? (
                            moment(dateRange.to).format("MMM DD, YYYY")
                          ) : (
                            <span>Pick a date</span>
                          )}
                        </>
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={{ to: dateRange.to }}
                        onSelect={(date) => {
                          setDateRange({ ...dateRange, to: date });
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                {/* <Button onClick={submitShifts}>Save</Button> */}
              </div>

              <div className="flex flex-row justify-center items-center w-full gap-3">
                {/* Shift Type */}
                <div className="flex flex-col">
                  <Label>Shift Type</Label>
                  <Select
                    onValueChange={handleShiftTypeChange}
                    value={shiftType}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Select Shift" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Shifts</SelectLabel>
                        <SelectItem value="Shift1">
                          Shift 1 (6AM - 2PM)
                        </SelectItem>
                        <SelectItem value="Mid Shift">
                          Mid Shift 1 (10AM - 6PM)
                        </SelectItem>
                        <SelectItem value="Shift2">
                          Shift 2 (2PM - 10PM)
                        </SelectItem>
                        <SelectItem value="Shift3">
                          Shift 3 (10PM - 6AM)
                        </SelectItem>
                        <SelectItem value="Open Shift">
                          Daybreak Shift (12PM - 11:59AM (Next Day))
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                {/* Start Time */}
                <div className="flex flex-col">
                  <Label>Start Time</Label>
                  {/* <TimeRangeSPicker value={timeRange} onChange={setTimeRange} /> */}

                  <Input
                    type="time"
                    value={timeRange}
                    // onChange={setTimeRange}
                    onChange={(e) => {
                      setTimeRange(e.target.value);
                    }}
                    className="w-[120px]"
                  />
                </div>

                {/* Duration */}
                <div className="flex flex-col">
                  <Label>Duration (Hrs)</Label>
                  <Input
                    className="w-[100px]"
                    type="number"
                    value={duration}
                    onChange={(e) => {
                      const val = e.target.value;
                      // If empty input, treat it as 0 or "" based on what you want
                      setDuration(val === "" ? 0 : parseInt(val));
                    }}
                  />
                </div>

                {/* Generate Button */}
                <div className="flex flex-col self-end">
                  {/* {btnType === "btnGen" ? ( */}
                  <>
                    <Label className="invisible">Save 0</Label>
                    <Button onClick={submitShifts}>Save</Button>
                  </>

                  <>
                    {/* <Label className="invisible">Save</Label>
                  <Button onClick={generateShifts("btnSave")}>Save</Button> */}
                  </>
                </div>
              </div>

              {/* {shifts.length > 0 && (
                <>
                  {shifts.map((shift) => (
                    <>
                      <div className="p-3">
                        <Card>
                          <CardTitle className="text-lg flex justify-center items-center">
                            {shift.type}
                          </CardTitle>
                          <CardContent>
                            <div className="flex flex-row justify-center items-center gap-3 pb-4">
                              <div>
                                <Label>From</Label>
                                <DateShiftPicker
                                  value={shift.fromDate} // ✅ Correct (passing a single date)
                                  onChange={(date) =>
                                    updateShift(shift.id, "fromDate", date)
                                  }
                                />
                              </div>
                              <div>
                                <Label>To</Label>
                                <DateShiftPicker
                                  value={shift.toDate} // ✅ Correct (passing a single date)
                                  onChange={(date) =>
                                    updateShift(shift.id, "toDate", date)
                                  }
                                />
                              </div>
                            </div>

                            <div className="flex flex-row justify-center items-center gap-2">
                              <Input
                                type="time"
                                value={shift.startTime}
                                onChange={(e) =>
                                  updateShift(
                                    shift.id,
                                    "startTime",
                                    e.target.value
                                  )
                                }
                                className="w-[120px]"
                              />
                              <Input
                                type="time"
                                value={shift.endTime}
                                disabled
                                className="w-[120px] bg-gray-100"
                              />
                              <Button
                                variant="destructive"
                                size="icon"
                                onClick={() => deleteShift(shift.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </>
                  ))}
                </>
              )} */}
            </Card>
          </>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Valid From</TableHead>
                  <TableHead>Valid To</TableHead>
                  <TableHead>Start Time</TableHead>
                  <TableHead>Duration(Hrs)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {page.selected.shifts?.length ? (
                  // table.getRowModel().rows.map((row) => (
                  <>
                    {page.selected.shifts.map((shift, index) => (
                      <TableRow
                      // key={row.id}
                      // data-state={row.original.status === "Active" && "selected"}
                      >
                        <TableCell>{shift.type}</TableCell>
                        <TableCell>
                          {moment(shift.valid_from).format("MMM DD, YYYY")}
                        </TableCell>
                        <TableCell>
                          {moment(shift.valid_to).format("MMM DD, YYYY")}
                        </TableCell>
                        <TableCell>{shift.start_time}</TableCell>
                        <TableCell>{shift.duration}</TableCell>
                        {/* <TableCell>Value</TableCell> */}
                      </TableRow>
                    ))}
                  </>
                ) : (
                  // ))
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      No results.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </>
        )}
      </>
    </>
  );
}

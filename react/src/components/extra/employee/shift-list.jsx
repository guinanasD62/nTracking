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

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@ui/table";
import { Card, CardContent, CardTitle } from "../../../components/ui/card";
import { Label } from "../../../components/ui/label";
import { Input } from "../../../components/ui/input";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CalendarIcon, ChevronLeft, Trash2, XCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";

import { cn } from "@/lib/utils";
import moment from "moment";
import { DateShiftPicker } from "./date-picker-shifts";
import axiosClient from "@/lib/axios-client";
import { toast } from "sonner";
import { useEffect } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DotsHorizontalIcon } from "@radix-ui/react-icons";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
export function ShiftList({ setPage, page, data, reload }) {
  const [shifts, setShifts] = useState([]);
  const [open, setOpen] = useState(false);

  const [pages, setPages] = useState("1");

  const [dateRange, setDateRange] = useState({
    from: moment().toDate(),
    to: moment().add(10, "days").toDate(),
  });

  const [shiftType, setShiftType] = useState("");
  const [timeRange, setTimeRange] = useState("");
  const [duration, setDuration] = useState(0);
  // const [shiftsEdit, setShiftsEdit] = useState([]);
  const [shiftID, setshiftID] = useState();
  const [userID, setuserID] = useState();

  const editShifts = (value) => {
    setuserID(value.user_id);
    setshiftID(value.id);
    setShiftType(value.type);
    setTimeRange(value.start_time);
    setDuration(value.duration);
    // setShiftsEdit(value.schedules);
    setDateRange({
      from: value.valid_from,
      to: value.valid_to,
    });

    setPages("2");
    console.log("dwada: ", value);
  };
  const updateShift = (id, field, value) => {
    // setShiftsEdit((prevShifts) =>
    //   prevShifts.map((shift) =>
    //     shift.id === id
    //       ? {
    //           ...shift,
    //           [field]: value,
    //           end_time:
    //             field === "start_time"
    //               ? moment(value, "HH:mm")
    //                   .add(duration, "hours")
    //                   .format("HH:mm")
    //               : shift.end_time,
    //         }
    //       : shift
    //   )
    // );
  };

  // Function to delete a shift
  const deleteShift = (id) => {
    // setShiftsEdit((prevShifts) =>
    //   prevShifts.filter((shift) => shift.id !== id)
    // );
  };

  const [saving, setSaving] = useState(false);
  const submitUpdate = async () => {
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
        const scheduleInfo = {
          user_id: page.selected.id,
          valid_from: moment(dateRange.from).format("YYYY-MM-DD"),
          valid_to: moment(dateRange.to).format("YYYY-MM-DD"),
          start_time: timeRange,
          type: shiftType,
          duration: duration,
          added_by: userID,
          schedules: shifts.map((shift) => ({
            id: shift.id ?? null, // null for new, existing should have real id
            date_from: moment(shift.fromDate).format("YYYY-MM-DD"),
            date_to: moment(shift.toDate).format("YYYY-MM-DD"),
            start_time: shift.startTime,
            end_time: shift.endTime,
          })),
        };

        console.log("shiftID: ", shiftID);
        console.log("schdeuleInfo: ", scheduleInfo);

        const promise = () =>
          new Promise((resolve, reject) => {
            axiosClient.post(`/update-shift/${shiftID}`, scheduleInfo).then(
              (resp) => resolve(resp),
              (err) => reject(err)
            );
          });

        toast.promise(promise, {
          loading: "Applying changes...",
          success: (resp) => {
            setSaving(false);
            // setShiftType("");
            // setTimeRange("");
            // setDuration(0);
            // setShifts([]);
            console.log("saved:", resp);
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

  useEffect(() => {
    console.log("dateRange.from: ", dateRange.from);
    console.log("dateRange.to: ", dateRange.to);
    console.log("duration: ", duration);
    console.log("timeRange: ", timeRange);

    console.log("shiftType: ", shiftType);
    const debounce = setTimeout(() => {
      if (
        dateRange.from &&
        dateRange.to &&
        duration &&
        timeRange &&
        shiftType
      ) {
        console.log("generateShift");
        generateShift();
      }
    }, 300); // debounce delay (milliseconds)

    return () => clearTimeout(debounce); // cleanup on each re-render
  }, [dateRange.from, dateRange.to, duration, timeRange, shiftType]);
  if (!data.shifts || data.shifts.length === 0) {
    return (
      <div>
        <div className="flex space-x-2 ml-4 items-center">
          <ChevronLeft
            className="cursor-pointer"
            onClick={() => {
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

              <span className="max-w-[500px] truncate font-medium">
                {page.selected.name}
              </span>
            </>
          )}
        </div>
        <div className="text-center text-gray-500 py-5">
          No shifts available.
        </div>
      </div>
    );
  }
  return (
    <>
      <>
        <div className="flex space-x-2 ml-4 items-center">
          <ChevronLeft
            className="cursor-pointer"
            onClick={() => {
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

              <span className="max-w-[500px] truncate font-medium">
                {page.selected.name}
              </span>
            </>
          )}
        </div>

        {pages === "1" ? (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Valid From</TableHead>
                  <TableHead>Valid To</TableHead>
                  <TableHead>Start Time</TableHead>
                  <TableHead>Duration(Hrs)</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.shifts?.length ? (
                  // table.getRowModel().rows.map((row) => (
                  <>
                    {data.shifts.map((shift, index) => (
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

                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                className="flex h-8 w-8 p-0 data-[state=open]:bg-muted"
                              >
                                <DotsHorizontalIcon className="h-4 w-4" />
                                <span className="sr-only">Open menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="w-[160px]"
                            >
                              <DropdownMenuItem
                                onClick={() => {
                                  setShifts([]);
                                  setShifts(shift.schedules);
                                  setOpen(true);
                                }}
                              >
                                View
                              </DropdownMenuItem>

                              <DropdownMenuItem
                                onClick={() => {
                                  editShifts(shift);
                                }}
                              >
                                Edit
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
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
        ) : (
          <>
            <>
              {" "}
              <Card className="relative h-full p-2 pt-10">
                {/* X icon absolutely positioned in top-right */}
                <XCircle
                  onClick={() => setPages("1")}
                  className="absolute top-2 right-7 text-gray-500 hover:text-red-500 cursor-pointer"
                  size={20}
                />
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
                    <Select onValueChange={setShiftType} value={shiftType}>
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
                      <Button onClick={submitUpdate}>Update</Button>
                      {/* <Button>Update</Button> */}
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
                              {shiftType}
                            </CardTitle>
                            <CardContent>
                              <div className="flex flex-row justify-center items-center gap-3 pb-4">
                                <div>
                                  <Label>From</Label>
                                  <DateShiftPicker
                                    value={shift.fromDate} // ✅ Correct (passing a single date)
                                    onChange={(date) =>
                                      updateShift(shift.id, "date_from", date)
                                    }
                                  />
                                </div>
                                <div>
                                  <Label>To</Label>
                                  <DateShiftPicker
                                    value={shift.date_to} // ✅ Correct (passing a single date)
                                    onChange={(date) =>
                                      updateShift(shift.id, "date_to", date)
                                    }
                                  />
                                </div>
                              </div>

                              <div className="flex flex-row justify-center items-center gap-2">
                                <Input
                                  type="time"
                                  value={shift.start_time}
                                  onChange={(e) =>
                                    updateShift(
                                      shift.id,
                                      "start_time",
                                      e.target.value
                                    )
                                  }
                                  className="w-[120px]"
                                />
                                <Input
                                  type="time"
                                  value={shift.end_time}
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
          </>
        )}
      </>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[90vw] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Daily Schedule</DialogTitle>
            {/* <DialogDescription>
              Make changes to your profile here. Click save when you're done.
            </DialogDescription> */}
          </DialogHeader>

          {/* ✅ Scrollable content wrapper */}
          <div className="grid gap-4 py-4 max-h-[300px] overflow-y-auto pr-2">
            {shifts.map((shift, index) => (
              <div
                key={index}
                className="border border-gray-400 rounded-md p-4 hover:bg-blue-500 hover:text-white cursor-pointer transition-all"
              >
                <div className="flex flex-row justify-between">
                  {}
                  <div>
                    <Label className="font-bold">
                      {moment(shift.date_from).format("MMM DD, YYYY")}{" "}
                      {shift.start_time}
                    </Label>
                    <p className="text-sm">Start</p>
                  </div>
                  <div>
                    <Label className="font-bold">
                      {moment(shift.date_to).format("MMM DD, YYYY")}{" "}
                      {shift.end_time}
                    </Label>
                    <p className="text-sm">End</p>
                  </div>
                </div>
                {/* You can display more shift info here */}
              </div>
            ))}
          </div>

          {/* <DialogFooter className="sticky bottom-0 bg-white pt-4">
            <Button type="submit">Save changes</Button>
          </DialogFooter> */}
        </DialogContent>
      </Dialog>
    </>
  );
}

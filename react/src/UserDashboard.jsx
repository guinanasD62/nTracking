import { useEffect, useRef, useState } from "react";
import { useDashboardContext } from "@/context/DashboardContextProvider";
// import ActivityChart from "./components/ActivityChart";
import ProductivityChart from "./components/ProductivityChart";
import axiosClient from "@/lib/axios-client";

import { ScrollArea } from "./components/ui/scroll-area";
import { Separator } from "./components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";

import { handleAllocateTime, CandleData, secondsToHuman } from "./lib/timehash";

import { TeamAppList } from "./components/extra/team-app-list";
import { DatePicker } from "./components/extra/date-picker";
import { v4 as uuidv4 } from "uuid";
import moment from "moment";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "./components/ui/card";
import TeamWorkHours from "./components/extra/team-work-hours";
import { Skeleton } from "./components/ui/skeleton";
import { useStateContext } from "./context/ContextProvider";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./components/ui/popover";
import { Button } from "./components/ui/button";
import {
  BookDashed,
  CalendarIcon,
  Hourglass,
  Loader,
  LucideAlarmClockOff,
  Presentation,
  Waypoints,
} from "lucide-react";
import { Calendar } from "./components/ui/calendar";
import { cn } from "./lib/utils";
import { format } from "date-fns";
import ChartComponent from "./components/UserProductivityChart";
import UserProductivityChart from "./components/UserProductivityChart";
import { data } from "autoprefixer";
import UserTransactions from "./components/extra/UserTransactions";
import { Label } from "./components/ui/label";
import { Input } from "./components/ui/input";
import AdminProductivityChart from "./components/AdminProductivityChart";
const CATEGORY = ["Unproductive", "Productive", "Neutral"];

function UserDashboard() {
  // const { date } = useDashboardContext();
  // const { currentTeam } = useStateContext();
  const [userid, setuserid] = useState(localStorage.getItem("USERID"));
  // const [productivity, setProductivity] = useState([]);
  // const [rawApps, setRawApps] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const [appList, setAppList] = useState({
    Productive: [],
    Unproductive: [],
    Neutral: [],
  });

  const [appData, setappData] = useState([]);

  const [dateGroupedData, setDateGroupedData] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedDateData, setSelectedDateData] = useState([]);

  const [shift, shiftInfo] = useState({});
  const [shiftSched, shiftInfoSched] = useState({});

  const [total, setTotal] = useState({
    productiveHrs: "No Data",
    unproductiveHrs: "No Data",
    neutralHrs: "No Data",
    nfHrs: "No Data",
    omHrs: "No Data",
    idle: "No Data",
    late: 0,
    absent: 0,
    present: 0,
  });

  function formatTime(seconds) {
    if (!seconds || isNaN(seconds)) return "0s"; // Handle invalid or undefined inputs
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    let result = [];
    if (hrs > 0) result.push(`${hrs}hr`);
    if (mins > 0) result.push(`${mins}m`);
    if (secs > 0 || result.length === 0) result.push(`${secs}s`);

    return result.join(" ");
  }
  const formatDateForAPI = (date) => {
    const options = {
      timeZone: "Asia/Manila",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    };
    const formatter = new Intl.DateTimeFormat("en-PH", options);

    const [month, day, year] = formatter.format(date).split("/");
    return `${year}-${month}-${day}`; // Format as yyyy-MM-dd
  };

  const [summary, setSummary] = useState({
    productive: "–– ––",
    unproductive: "–– ––",
    neutral: "–– ––",
    idle: "–– ––",
  });

  const [rawApps, setRawApps] = useState([]);

  const [viewVDI, setVDIView] = useState(0);
  const [hasviewVDI, sethasVDIView] = useState(false);

  const handleFetchData = async (datevalue) => {
    setIsLoading(true);

    // Reset totals
    setTotal({
      ...total,
      productiveHrs: "0s",
      unproductiveHrs: "0s",
      neutralHrs: "0s",
      nfHrs: "0s",
      omHrs: "0s",
      idle: "0s",
    });

    // Reset appList
    setAppList({
      ...appList,
      Productive: [],
      Unproductive: [],
      Neutral: [],
    });

    if (!userid) {
      // console.error("UserID is required.");
      setIsLoading(false);
      return;
    }

    const date = new Date();
    // const formattedDate = new Date(datevalue).toISOString().split("T")[0];
    const userIdAsInteger = parseInt(userid, 10);

    try {
      const response = await axiosClient.get("/tracking/apps/userdatawcatm", {
        params: {
          userid: userIdAsInteger,
          date: formatDateForAPI(datevalue),
        },
      });

      const { data } = response;

      const { productive, unproductive, neutral } = response.data.data;
      shiftInfo(response.data.shift);
      shiftInfoSched(response.data.shift_info);
      console.log("response.data.data: ", response.data);
      // Flatten all the nested arrays into one array
      const productiveFlattened = productive.flat();
      const unproductiveFlattened = unproductive.flat();
      const neutralFlattened = neutral.flat();

      // const formattedDate = formatDateForAPI(datevalue);
      // const cutoff = new Date("2025-07-19");
      // const currentDate = new Date(formattedDate);

      let productiveFiltered = [];
      let unproductiveFiltered = [];
      let neutralFiltered = [];

      let omList = [];

      let nfList = [];

      const productiveVDI = productiveFlattened.filter(
        (item) => item.type === "VDI"
      );
      const unproductiveVDI = unproductiveFlattened.filter(
        (item) => item.type === "VDI"
      );
      const neutralVDI = neutralFlattened.filter((item) => item.type === "VDI");
      const allVDI = [...productiveVDI, ...unproductiveVDI, ...neutralVDI];

      const productiveLocal = productiveFlattened.filter(
        (item) => item.type === "LOCAL"
      );
      const unproductiveLocal = unproductiveFlattened.filter(
        (item) => item.type === "LOCAL"
      );
      const neutralLocal = neutralFlattened.filter(
        (item) => item.type === "LOCAL"
      );

      const allLocal = [
        ...productiveLocal,
        ...unproductiveLocal,
        ...neutralLocal,
      ];

      let viewType = "";
      if (allVDI.length > 0 && allLocal.length > 0) {
        console.log("Both VDI and LOCAL have records.");
        viewType = "B";
      } else if (allVDI.length > 0) {
        console.log("VDI has records, but LOCAL does not.");

        viewType = "V";
      } else if (allLocal.length > 0) {
        console.log("LOCAL has records, but VDI does not.");

        viewType = "L";
      } else {
        console.log("Neither VDI nor LOCAL has records.");

        viewType = "N";
      }
      console.log("viewType: ", viewType);

      if (viewType === "B") {
        sethasVDIView(true);

        if (viewVDI === 1) {
          console.log("VDI vIEW");
          productiveFiltered = productiveVDI;
          unproductiveFiltered = unproductiveVDI;
          neutralFiltered = neutralVDI;
        } else {
          console.log("LOCAL vIEW");

          productiveFiltered = productiveLocal;
          unproductiveFiltered = unproductiveLocal;
          neutralFiltered = neutralLocal;
          const omListFiltered = data.standbylist
            .filter((item) => item.description === "OM")
            .map(({ start_time, ...rest }) => ({
              ...rest,
              time: start_time, // Rename start_time to time
            }));

          const nfListFiltered = data.standbylist
            .filter((item) => item.description === "NF")
            .map(({ start_time, ...rest }) => ({
              ...rest,
              time: start_time, // Rename start_time to time
            }));

          omList = omListFiltered;
          nfList = nfListFiltered;
        }
      } else if (viewType === "V") {
        sethasVDIView(false);
        productiveFiltered = productiveVDI;
        unproductiveFiltered = unproductiveVDI;
        neutralFiltered = neutralVDI;
        const omListFiltered = data.standbylist
          .filter((item) => item.description === "OM")
          .map(({ start_time, ...rest }) => ({
            ...rest,
            time: start_time, // Rename start_time to time
          }));

        const nfListFiltered = data.standbylist
          .filter((item) => item.description === "NF")
          .map(({ start_time, ...rest }) => ({
            ...rest,
            time: start_time, // Rename start_time to time
          }));

        omList = omListFiltered;
        nfList = nfListFiltered;
      } else if (viewType === "L") {
        sethasVDIView(false);
        productiveFiltered = productiveLocal;
        unproductiveFiltered = unproductiveLocal;
        neutralFiltered = neutralLocal;
        const omListFiltered = data.standbylist
          .filter((item) => item.description === "OM")
          .map(({ start_time, ...rest }) => ({
            ...rest,
            time: start_time, // Rename start_time to time
          }));

        const nfListFiltered = data.standbylist
          .filter((item) => item.description === "NF")
          .map(({ start_time, ...rest }) => ({
            ...rest,
            time: start_time, // Rename start_time to time
          }));

        omList = omListFiltered;
        nfList = nfListFiltered;
      } else {
        sethasVDIView(false);
      }

      const dataarrayList = {
        productive: productiveFiltered,
        unproductive: unproductiveFiltered,
        neutral: neutralFiltered,
        om: omList,
        nf: nfList,
      };

      function adjustEntries(data, shiftStart, shiftEnd) {
        // Parse shift boundaries
        const shiftStartDate = new Date(shiftStart);
        const shiftEndDate = new Date(shiftEnd);
        const shiftStartDateStr = shiftStart.split(" ")[0];
        const shiftEndDateStr = shiftEnd.split(" ")[0];
        const shiftStartTime = shiftStart.split(" ")[1];
        const shiftEndTime = shiftEnd.split(" ")[1];

        // Process all entries (including om and nf) for shift boundary adjustments
        const allCategories = [
          "productive",
          "unproductive",
          "neutral",
          "om",
          "nf",
        ];
        let processedEntries = {};

        // First pass: adjust all entries to shift boundaries
        allCategories.forEach((category) => {
          processedEntries[category] = data[category].map((entry) => {
            let adjusted = { ...entry };
            const entryDateStr = entry.date;

            // Adjust start time if it overlaps shift start
            if (
              entryDateStr === shiftStartDateStr &&
              entry.time < shiftStartTime &&
              entry.end_time > shiftStartTime
            ) {
              adjusted.time = shiftStartTime;
            }

            // Adjust end time if it overlaps shift end
            if (
              entryDateStr === shiftEndDateStr &&
              entry.end_time > shiftEndTime &&
              entry.time < shiftEndTime
            ) {
              adjusted.end_time = shiftEndTime;
            }

            // Recalculate duration
            const start = new Date(`${adjusted.date} ${adjusted.time}`);
            const end = new Date(`${adjusted.date} ${adjusted.end_time}`);
            adjusted.duration = (end - start) / 1000;

            return adjusted;
          });
        });

        // Second pass: handle priority conflicts (om/nf over others)
        const finalEntries = {
          productive: [],
          unproductive: [],
          neutral: [],
          om: [...processedEntries.om], // om entries stay as-is
          nf: [...processedEntries.nf], // nf entries stay as-is
        };

        // Process regular categories (productive, unproductive, neutral)
        ["productive", "unproductive", "neutral"].forEach((category) => {
          processedEntries[category].forEach((entry) => {
            const entryStart = new Date(`${entry.date} ${entry.time}`);
            const entryEnd = new Date(`${entry.date} ${entry.end_time}`);
            let chunks = [{ ...entry }]; // Start with the original entry

            // Check against all om entries
            processedEntries.om.forEach((omEntry) => {
              const omStart = new Date(`${omEntry.date} ${omEntry.time}`);
              const omEnd = new Date(`${omEntry.date} ${omEntry.end_time}`);
              let newChunks = [];

              chunks.forEach((chunk) => {
                const chunkStart = new Date(`${chunk.date} ${chunk.time}`);
                const chunkEnd = new Date(`${chunk.date} ${chunk.end_time}`);

                if (chunkStart < omEnd && chunkEnd > omStart) {
                  // Entry before om
                  if (chunkStart < omStart) {
                    newChunks.push({
                      ...chunk,
                      end_time: omEntry.time,
                      duration: (omStart - chunkStart) / 1000,
                    });
                  }
                  // Entry after om
                  if (chunkEnd > omEnd) {
                    newChunks.push({
                      ...chunk,
                      time: omEntry.end_time,
                      duration: (chunkEnd - omEnd) / 1000,
                    });
                  }
                } else {
                  newChunks.push(chunk);
                }
              });
              chunks = newChunks;
            });

            // Check against all nf entries
            processedEntries.nf.forEach((nfEntry) => {
              const nfStart = new Date(`${nfEntry.date} ${nfEntry.time}`);
              const nfEnd = new Date(`${nfEntry.date} ${nfEntry.end_time}`);
              let newChunks = [];

              chunks.forEach((chunk) => {
                const chunkStart = new Date(`${chunk.date} ${chunk.time}`);
                const chunkEnd = new Date(`${chunk.date} ${chunk.end_time}`);

                if (chunkStart < nfEnd && chunkEnd > nfStart) {
                  // Entry before nf
                  if (chunkStart < nfStart) {
                    newChunks.push({
                      ...chunk,
                      end_time: nfEntry.time,
                      duration: (nfStart - chunkStart) / 1000,
                    });
                  }
                  // Entry after nf
                  if (chunkEnd > nfEnd) {
                    newChunks.push({
                      ...chunk,
                      time: nfEntry.end_time,
                      duration: (chunkEnd - nfEnd) / 1000,
                    });
                  }
                } else {
                  newChunks.push(chunk);
                }
              });
              chunks = newChunks;
            });

            // Add all remaining chunks to final entries
            finalEntries[category].push(...chunks);
          });
        });

        return finalEntries;
      }
      let productiveHrs = 0;
      let unproductiveHrs = 0;
      let neutralHrs = 0;
      let nfHrs = 0;
      let omHrs = 0;

      let highestEndTime = null;
      let lowestStartTime = null;

      const updateTimes = (start, end) => {
        const startTime = moment(start, "HH:mm:ss");
        const endTime = moment(end, "HH:mm:ss");

        if (!lowestStartTime || startTime.isBefore(lowestStartTime)) {
          lowestStartTime = startTime;
        }
        if (!highestEndTime || endTime.isAfter(highestEndTime)) {
          highestEndTime = endTime;
        }
      };
      const adjustedData = adjustEntries(
        dataarrayList,
        response.data.shift_info.start,
        response.data.shift_info.end
      );

      adjustedData.productive.forEach((app) => {
        productiveHrs += app.duration;
        updateTimes(app.time, app.end_time);
      });
      adjustedData.unproductive.forEach((app) => {
        unproductiveHrs += app.duration;
        updateTimes(app.time, app.end_time);
      });
      adjustedData.neutral.forEach((app) => {
        neutralHrs += app.duration;
        updateTimes(app.time, app.end_time);
      });
      adjustedData.om.forEach((app) => {
        updateTimes(app.start_time, app.end_time);
        omHrs += app.duration;
      });

      adjustedData.nf.forEach((app) => {
        updateTimes(app.start_time, app.end_time);
        nfHrs += app.duration;
      });

      console.log("adjustedDatsa: ", adjustedData);

      const transformed = transformDataByDate(adjustedData);
      console.log("transformed: ", transformed);
      setDateGroupedData(transformed);
      if (transformed.length > 0) {
        const firstDate = transformed[0].date;

        handleDateClick(firstDate, transformed);
      }
      setappData(adjustedData);
      let totalidle = 0;

      console.log(
        `lowestStartTime: ${lowestStartTime} || highestEndTime: ${highestEndTime}`
      );
      if (lowestStartTime && highestEndTime) {
        const duration = moment.duration(highestEndTime.diff(lowestStartTime));
        let totalSeconds = duration.asSeconds();

        totalidle =
          totalSeconds -
          (productiveHrs + unproductiveHrs + neutralHrs + nfHrs + omHrs);
      }

      setTotal({
        ...total,
        productiveHrs: formatTime(productiveHrs),
        unproductiveHrs: formatTime(unproductiveHrs),
        neutralHrs: formatTime(neutralHrs),
        nfHrs: formatTime(nfHrs),
        omHrs: formatTime(omHrs),
        idle: formatTime(totalidle),
      });
    } catch (error) {
      console.error("Error fetching data: ", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDateClick = (date) => {
    console.log("date: ", date);
    setSelectedDate(date);
  };

  useEffect(() => {
    setIsLoading(true);
    if (selectedDate && dateGroupedData.length) {
      const dateData = dateGroupedData.find(
        (d) =>
          new Date(d.date).toISOString().split("T")[0] ===
          new Date(selectedDate).toISOString().split("T")[0]
      );
      setSelectedDateData(dateData);
    }
    setIsLoading(false);
  }, [selectedDate, dateGroupedData]);
  const transformDataByDate = (appData) => {
    // Get all unique dates from all categories
    const allDates = new Set();

    // Collect all unique dates
    Object.values(appData).forEach((category) => {
      category.forEach((item) => {
        if (item.date) {
          allDates.add(item.date);
        }
      });
    });

    // Convert Set to array and sort dates
    const sortedDates = Array.from(allDates).sort(
      (a, b) => new Date(a) - new Date(b)
    );

    // Create new structure grouped by date
    return sortedDates.map((date) => {
      const dateEntry = { date };

      // For each category (nf, om, etc.)
      Object.keys(appData).forEach((category) => {
        // Filter items for this date and category
        dateEntry[category] = appData[category].filter(
          (item) => item.date === date
        );
      });

      return dateEntry;
    });
  };

  const { date, setDate } = useDashboardContext();
  const btnRef = useRef(null);

  useEffect(() => {
    handleFetchData(date);
  }, [date, userid, viewVDI]);
  const handleDateChange = (newDate) => {
    setDate(newDate);
    // btnRef.current.click();
    console.log("newDate: ", newDate);
    handleFetchData(newDate);
  };
  return (
    <>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h2 className="text-lg font-semibold md:text-2xl">User Dashboard</h2>
          {hasviewVDI &&
            (viewVDI === 0 ? (
              <Button onClick={() => setVDIView(1)}>View VDI</Button>
            ) : (
              <Button onClick={() => setVDIView(0)}>View LOCAL</Button>
            ))}
        </div>
        <div>
          {!isLoading ? (
            <>
              {shift ? (
                <>
                  <Label>
                    {shift.type} : {shiftSched?.start?.split(" ")[1] || "--:--"}{" "}
                    - {shiftSched?.end?.split(" ")[1] || "--:--"}
                  </Label>
                </>
              ) : (
                <>
                  <Label>
                    Open Shift : {shiftSched?.start?.split(" ")[1] || "--:--"} -{" "}
                    {shiftSched?.end?.split(" ")[1] || "--:--"}
                  </Label>
                </>
              )}
            </>
          ) : (
            <Skeleton className="w-[140px] h-[32px] bg-slate-200" />
          )}
        </div>
        <div className="">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                ref={btnRef}
                variant={"outline"}
                className={cn(
                  "max-w-64 justify-start text-left  font-normal",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "PPP") : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={date}
                onSelect={handleDateChange}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 sm:grid-cols-1">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Productive Hours
            </CardTitle>
          </CardHeader>
          <CardContent className="flex justify-between">
            <div className="text-2xl font-bold">
              {!isLoading ? (
                <span>{total.productiveHrs}</span>
              ) : (
                <Skeleton className="w-[140px] h-[32px] bg-slate-200" />
              )}
            </div>
            <Waypoints className="h-9 w-9" style={{ color: "#34d399" }} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Neutral</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-between">
            <div className="text-2xl font-bold">
              {!isLoading ? (
                <span>{total.neutralHrs}</span>
              ) : (
                <Skeleton className="w-[140px] h-[32px] bg-slate-200" />
              )}
            </div>

            <BookDashed className="h-9 w-9" style={{ color: "#60a5fa" }} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unproductive</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-between">
            <div className="text-2xl font-bold">
              {!isLoading ? (
                <span>{total.unproductiveHrs}</span>
              ) : (
                <Skeleton className="w-[140px] h-[32px] bg-slate-200" />
              )}
            </div>

            <LucideAlarmClockOff
              className="h-9 w-9"
              style={{ color: "#f87171" }}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Idle</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-between">
            <div className="text-2xl font-bold">
              {!isLoading ? (
                <span>{total.idle}</span>
              ) : (
                <Skeleton className="w-[140px] h-[32px] bg-slate-200" />
              )}
            </div>

            <Loader className="h-9 w-9" style={{ color: "#808181" }} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">No Files</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-between">
            <div className="text-2xl font-bold">
              {" "}
              {!isLoading ? (
                <span>{total.nfHrs}</span>
              ) : (
                <Skeleton className="w-[140px] h-[32px] bg-slate-200" />
              )}
            </div>

            <Hourglass className="h-9 w-9" style={{ color: "#4683b5" }} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">On Meeting</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-between">
            <div className="text-2xl font-bold">
              {" "}
              {!isLoading ? (
                <span>{total.omHrs}</span>
              ) : (
                <Skeleton className="w-[140px] h-[32px] bg-slate-200" />
              )}
            </div>

            <Presentation className="h-9 w-9" style={{ color: "#018180" }} />
          </CardContent>
        </Card>
      </div>
      <div className="mb-4 grid gap-4 md:grid-cols-12 lg:grid-cols-2">
        <div className="col-span-4 md:col-span-5 lg:col-span-1 overflow-x-auto">
          <Card className="col-span-5 md:col-span-5 lg:col-span-1">
            <CardHeader>
              <CardTitle>Graph</CardTitle>
            </CardHeader>
            <CardContent className={"px-4 md:px-4 lg:px-4 col-span-5"}>
              {!isLoading ? (
                <Tabs defaultValue="time">
                  <TabsList className="">
                    <TabsTrigger value="time">Time Usage</TabsTrigger>
                    <TabsTrigger value="app">App Usage</TabsTrigger>
                  </TabsList>

                  <TabsContent value="app">
                    <AdminProductivityChart dataraw={appData} />
                  </TabsContent>
                  <TabsContent value="time">
                    {dateGroupedData.length > 1 && (
                      <div className="date-buttons flex gap-2">
                        {dateGroupedData.map((row) => (
                          <Button
                            key={row.date}
                            onClick={() => handleDateClick(row.date)} // pass the whole row
                            className={`date-button ${
                              selectedDate === row.date ? "active" : ""
                            }`}
                          >
                            {new Date(row.date).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })}
                          </Button>
                        ))}
                      </div>
                    )}

                    <UserProductivityChart dataraw={selectedDateData} />
                  </TabsContent>
                </Tabs>
              ) : (
                <div className="flex flex-col gap-3">
                  <Skeleton className="w-[140px] h-[32px] bg-slate-200" />
                  <Skeleton className="w-[200px] h-[32px] bg-slate-200" />
                  <Skeleton className="w-[160px] h-[32px] bg-slate-200" />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        <Card className="col-span-5 md:col-span-5 lg:col-span-1">
          <CardHeader>
            <CardTitle>Apps</CardTitle>
          </CardHeader>
          <CardContent className={"px-4 md:px-4 lg:px-4"}>
            {!isLoading ? (
              <Tabs defaultValue="productive" className="w-full">
                <TabsList className="grid w-full grid-cols-4 sm:grid-cols-4 md:grid-cols-4 gap-2">
                  <TabsTrigger value="productive">Productive</TabsTrigger>
                  <TabsTrigger value="unproductive">Unproductive</TabsTrigger>
                  <TabsTrigger value="neutral">Neutral</TabsTrigger>
                  <TabsTrigger value="om">OM/NF</TabsTrigger>
                </TabsList>
                <TabsContent value="productive">
                  <UserTransactions
                    data={appData.productive}
                    type="PRODUCTIVE"
                  />
                </TabsContent>
                <TabsContent value="unproductive">
                  <UserTransactions
                    data={appData.unproductive}
                    type="UNPRODUCTIVE"
                  />
                </TabsContent>
                <TabsContent value="neutral">
                  <UserTransactions data={appData.neutral} type="NEUTRAL" />
                </TabsContent>
                <TabsContent value="om">
                  <UserTransactions data={appData} type="OM" />
                </TabsContent>
              </Tabs>
            ) : (
              <div className="flex flex-col gap-3">
                <Skeleton className="w-[140px] h-[32px] bg-slate-200" />
                <Skeleton className="w-[200px] h-[32px] bg-slate-200" />
                <Skeleton className="w-[160px] h-[32px] bg-slate-200" />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

export default UserDashboard;

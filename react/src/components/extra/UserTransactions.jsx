import { Avatar, AvatarFallback, AvatarImage } from "@ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@ui/tooltip";
import { useDashboardContext } from "@/context/DashboardContextProvider";
import { useEffect, useState } from "react";
import axiosClient from "@/lib/axios-client";
import { v4 as uuidv4 } from "uuid";
import moment from "moment";
import { secondsToHuman } from "@/lib/timehash";
import { Skeleton } from "../ui/skeleton";
import "./../../main.scss";
import { useStateContext } from "@/context/ContextProvider";
import { ScrollArea } from "../ui/scroll-area";

const UserTransactions = ({ data, type }) => {
  const [groupedData, setGroupedData] = useState([]);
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
  useEffect(() => {
    if (type === "PRODUCTIVE" || type === "UNPRODUCTIVE") {
      if (!Array.isArray(data) || data.length === 0) {
        setGroupedData([]);
        return;
      }

      // Group data by `categoryteam.header_name`
      const grouped = {};
      data.forEach((app) => {
        if (!app.end_time || !app.time || !app.categoryteam?.header_name)
          return;

        const endTime = moment(app.end_time, "HH:mm:ss");
        const startTime = moment(app.time, "HH:mm:ss");
        const duration = moment.duration(endTime.diff(startTime)).asSeconds();

        const headerName = app.categoryteam.header_name;

        if (!grouped[headerName]) {
          grouped[headerName] = {
            id: uuidv4(),
            name: headerName,
            icon: app.categoryteam.icon || "",
            abbreviation: app.categoryteam.abbreviation,
            totalDuration: 0,
          };
        }

        grouped[headerName].totalDuration += duration;
      });

      const groupedArray = Object.values(grouped);

      // Sort the grouped array by `totalDuration` in descending order
      groupedArray.sort((a, b) => b.totalDuration - a.totalDuration);

      // Set the sorted grouped data to state
      setGroupedData(groupedArray);
    } else if (type === "NEUTRAL") {
      if (!Array.isArray(data) || data.length === 0) {
        setGroupedData([]);
        return;
      }

      // Group data by `app.name`
      const grouped = {};
      data.forEach((app) => {
        if (!app.end_time || !app.time || !app.description) return;

        const endTime = moment(app.end_time, "HH:mm:ss");
        const startTime = moment(app.time, "HH:mm:ss");
        const duration = moment.duration(endTime.diff(startTime)).asSeconds();

        const appName = app.description; // Grouping by app.description

        if (!grouped[appName]) {
          grouped[appName] = {
            id: uuidv4(),
            name: appName,
            // Use categoryteam for icon/abbreviation if needed
            icon: app.categoryteam?.icon || "",
            abbreviation: app.categoryteam?.abbreviation || "",
            totalDuration: 0,
          };
        }

        grouped[appName].totalDuration += duration;
      });

      const groupedArray = Object.values(grouped);

      // Sort the grouped array by `totalDuration` in descending order
      groupedArray.sort((a, b) => b.totalDuration - a.totalDuration);

      setGroupedData(groupedArray);
    } else if (type === "NF" || type === "OM") {
      if (!data || !data.nf || !data.om) {
        setGroupedData([]);
        return;
      }

      const mergedArray = [...data.nf, ...data.om];
      // Sort the merged array by 'time' in descending order
      mergedArray.sort((a, b) => b.time.localeCompare(a.time));

      const updatedGroupedArray = mergedArray.map((item) => ({
        ...item,
        id: uuidv4(),
        abbreviation: item.description,
        icon: "...", // Remains unchanged as per your original code
        totalDuration: item.duration,
        name: item.description === "NF" ? "No Files" : "On Meeting",
      }));

      setGroupedData(updatedGroupedArray);
    }
  }, [data, type]);

  return (
    // <ScrollArea className="max-h-[18rem] overflow-auto">

    <div style={{ height: "400px" }}>
      {" "}
      {/* 18rem equivalent if 1rem = 16px */}
      <ScrollArea style={{ height: "100%" }}>
        {groupedData.map((item) => (
          <div key={item.id} className="flex items-center my-4">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <div>
                    <Avatar className="flex items-center justify-center">
                      <AvatarImage
                        className="h-6 w-6"
                        src={`/icons/${item.icon}`}
                        alt={item.name}
                      />
                      <AvatarFallback>
                        {item.abbreviation
                          ? item.abbreviation
                          : item.name.slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </TooltipTrigger>
                <TooltipContent>{item.name}</TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <div className="flex items-center justify-between w-full">
              <div className="ml-4 space-y-1 flex-grow mr-4">
                {type === "OM" && (
                  <p className="text-sm font-medium leading-none">
                    From: {item.time} To: {item.end_time}
                  </p>
                )}
                <p className="text-sm text-muted-foreground break-words">
                  {item.name}
                </p>
              </div>
              <div className="whitespace-nowrap font-medium mr-4">
                {formatTime(item.totalDuration)}
              </div>
            </div>
          </div>
        ))}
      </ScrollArea>
    </div>
  );
};

export default UserTransactions;

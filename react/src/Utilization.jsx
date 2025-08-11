import {
  useCallback,
  useMemo,
  useState,
  createContext,
  useEffect,
} from "react";
 
import { columns } from "@/components/extra/utilization/columns";
import { DataTable } from "@/components/extra/utilization/data-table";
import { v4 as uuidv4 } from "uuid";
import axiosClient from "./lib/axios-client";
import moment from "moment";
import { useDashboardContext } from "@/context/DashboardContextProvider";
import { useQuery } from "@tanstack/react-query";
// import { getLastActivity } from "./Employees";
import { useStateContext } from "./context/ContextProvider";
 
const CUTOFF_TIME = moment("12:00:00", "HH:mm");
 
const PaginationContext = createContext(10);
 
const Utilization = () => {
  const { date } = useDashboardContext();
  const { currentTeam } = useStateContext();
 
  function rand(min, max) {
    let decimal = Math.random();
    return parseFloat(
      Math.floor(Math.random() * (max - min + 1)) + min + decimal
    ).toFixed(2);
  }
 
  const getDayStatus = useCallback(
    (dayOfWeek) => {
      const today = moment(); // Current date
      const targetDay = moment(date).day(dayOfWeek); // Specific day of the week
      if (targetDay.isAfter(today, "day")) return "00:00"; // Future date
      if (targetDay.isBefore(today, "day")) return "00:00"; // Past date
      return null; // Current date (potentially needs further processing)
    },
    [date]
  );
 
  const [pagination, setPagination] = useState(PaginationContext);
 
  const dailyAttendance = (data) => {
    if (!data || data.productivity === "pending") return "00:00";
    const { productive_duration = 0, neutral_duration = 0 } = data.productivity;
    const totalProductiveSeconds = productive_duration + neutral_duration;
    const hours = Math.floor(totalProductiveSeconds / 3600);
    const minutes = Math.floor((totalProductiveSeconds % 3600) / 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };
  
 
  const { data, isLoading } = useQuery({
    queryKey: ["utilization", date, currentTeam],
    queryFn: async () => {
      // First API call: Trigger runutilization/weekly
      await axiosClient.put(`/runutilization/weekly/${moment(date).format("YYYY-MM-DD")}/${currentTeam}`);
     
      // Second API call: Fetch utilization data
      return axiosClient
        .get(`/utilization/weekly/${moment(date).format("YYYY-MM-DD")}/${currentTeam}`)
        .then(({ data }) => {
          let formatData = [];
          data.employees.forEach((emp) => {
            let filterByEmployee = data.data.filter(
              (item) => parseInt(item.userid) === emp.id
            );
            formatData.push({
              id: uuidv4(),
              employee: {
                id: emp.id,
                first: emp.first_name,
                last: emp.last_name,
              },
              name: `${emp.last_name}, ${emp.first_name}`,
              status: emp.active_status,
              attendance: filterByEmployee,
              holidays: ["2024-01-01"],
            });
          });
          return formatData;
        })
        .then((raw) => {
          const formData = raw.map((item) => {
            let days = {
              sunday: "Restday",
              monday: "00:00",
              tuesday: "00:00",
              wednesday: "00:00",
              thursday: "00:00",
              friday: "00:00",
              saturday: "00:00",
            };

            let totalProductiveSeconds = 0;
            let totalNeutralSeconds = 0;


 
            item.attendance.forEach((att) => {
              const day = moment(att.datein).format("dddd").toLowerCase();

              if (att?.productivity !== "pending") {
                const { productive_duration = 0, neutral_duration = 0 } = att.productivity;
                totalProductiveSeconds += productive_duration;
                totalNeutralSeconds += neutral_duration;

                const totalSeconds = productive_duration + neutral_duration;
                const hours = Math.floor(totalSeconds / 3600);
                const minutes = Math.floor((totalSeconds % 3600) / 60);
                days[day] = `${hours.toString().padStart(2, "0")}:${minutes
                  .toString()
                  .padStart(2, "0")}`;
              } else {
                days[day] = "00:00";
              }
            });

            if (item.holidays.length > 0) {
              item.holidays.forEach((holiday) => {
                const holidayDate = moment(holiday).format("dddd").toLowerCase();
                if (moment(holiday).isSame(moment(date), "week")) {
                  days[holidayDate] = "Holiday";
                }
              });
            }

            const formatTotal = (seconds) => {
              const h = Math.floor(seconds / 3600);
              const m = Math.floor((seconds % 3600) / 60);
              return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
            };

            return {
              ...item,
              ...days,
              totalProductive: formatTotal(totalProductiveSeconds),
              totalNeutral: formatTotal(totalNeutralSeconds),
            };
          });

          return formData;
        });
    },
  });

  const memoizedCols = useMemo(columns, []);

  useEffect(() => {
    setPagination(PaginationContext);
  }, []);

  return (
    <div className="hidden h-full flex-1 flex-col space-y-8 p-8 md:flex">
      {!isLoading && (
        <PaginationContext.Provider value={pagination}>
          <DataTable data={data} columns={memoizedCols} />
        </PaginationContext.Provider>
      )}
    </div>
  );
};

export default Utilization;
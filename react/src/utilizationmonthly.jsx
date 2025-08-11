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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowSingle,
} from "./components/ui/table";
import { Card, CardContent } from "./components/ui/card";
import SelectDialog from "./components/extra/employee-select-dialog";

import { DatePicker } from "./components/extra/date-picker";
import { Avatar, AvatarFallback, AvatarImage } from "./components/ui/avatar";
import { Input } from "./components/ui/input";

const CellBgColor = (day, cell, row) => {
  const today = moment().format("dddd").toLowerCase();
  const userIdsWithExemption = [145, 197];

  // Default cell background for missing or empty data
  if (cell === undefined || cell === null || cell === "" || cell === "00:00") {
    return "bg-gray-100 border-r";
  }

  // Apply background based on specific logic
  if (day === "name") return "border-r";
  if (day === "sunday") return "bg-gray-100 border-r";

  // If the cell is an exempted user (e.g., specific employee IDs) and the decimal value is >= 7
  if (userIdsWithExemption.includes(row.original.employee.id)) {
    if (parseFloat(cell) >= 7) {
      return "bg-green-500 border-r text-white hover:text-black";
    }
  }

  // If the cell contains "Absent" or less than 8 hours (convert it to decimal)
  const decimalValue = parseFloat(cell);

  if (decimalValue < 8 || cell === "Absent") {
    return "bg-red-500 border-r text-white hover:text-black"; // Red for less than 8 hours
  }

  // If the productive duration is 8 or more hours, use green
  if (decimalValue >= 8) {
    return "bg-green-500 border-r text-white hover:text-black"; // Green for 8 or more hours
  }

  // Default cell background (for other cases)
  return "border-r text-white";
};

const UtilizationMonthly = () => {
  const { date } = useDashboardContext();
  const { currentTeam } = useStateContext();

  const [mergedEmployees, setMergedEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [datesColumns, setDatesColumns] = useState([]);

  const handleFetchData = async () => {
    setLoading(true);
    const startOfMonth = moment(date).startOf("month");
    const endOfMonth = moment(date).endOf("month");

    // Array to hold the first day of each week in the month
    const firstDaysOfWeek = [];

    // Loop through the month and get the first day of each week
    let currentWeekStart = startOfMonth.clone().startOf("week"); // First day of the week of the given date

    // While the current week is still within the month
    while (currentWeekStart.isBefore(endOfMonth)) {
      firstDaysOfWeek.push(currentWeekStart.format("YYYY-MM-DD")); // Add first day of the week (in format YYYY-MM-DD)
      currentWeekStart.add(1, "week"); // Move to the next week
    }

    const mergedResults = {
      data: [],
      employees: [],
      range: [],
    };

    const seenEmployeeIds = new Set();
    const allDates = new Set();
    for (let weekStart of firstDaysOfWeek) {
      try {
        const { data } = await axiosClient.get(
          `/utilization/weekly/${weekStart}/${currentTeam}`
        );
        if (data.employees) {
          data.employees.forEach((employee) => {
            if (!seenEmployeeIds.has(employee.employee_id)) {
              mergedResults.employees.push(employee);
              seenEmployeeIds.add(employee.employee_id); // Mark this employee_id as seen
            }
          });
        }

        // Merge productivity data and collect unique dates
        if (data.data) {
          data.data.forEach((entry) => {
            allDates.add(entry.productivity.date);
          });
          mergedResults.data.push(...data.data);
        }
      } catch (error) {
        console.error(`Error fetching data for ${weekStart}: `, error);

        setLoading(false);
      }
    }

    setDatesColumns(Array.from(allDates).sort());

    // Set the merged employee data to state
    setMergedEmployees(mergedResults);
    setLoading(false); // Stop loading

    // fetchWeeklyData();

    // Now mergedResults contains data for each of the first days of the week in the month
    console.log("Merged Data: ", mergedResults);
    console.log("Merged allDates: ", allDates);
  };

  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    handleFetchData();
  }, [date, currentTeam]);

  // console.log(data, "data");
  if (mergedEmployees.length === 0) {
    return (
      <div className="h-full w-full bg-black flex justify-center items-center">
        <div className="spinner"></div>
      </div>
    );
  }

  const employeesWithProductivity = mergedEmployees.employees
    .map((employee) => {
      // Find corresponding data for the employee
      const productivityData = mergedEmployees.data.filter(
        (entry) => entry.employee.employee_id === employee.employee_id
      );

      const productivityMap = {};

      productivityData.forEach((prod) => {
        // Convert productive_duration from seconds to decimal (hours)
        const productiveDurationInDecimal = (
          (prod.productivity.productive_duration +
            prod.productivity.neutral_duration) /
          3600
        ).toFixed(2); // Round to 2 decimal places
        productivityMap[prod.productivity.date] = productiveDurationInDecimal;
      });

      return {
        ...employee,
        name: `${employee.last_name}, ${employee.first_name}`, // Merge first_name and last_name
        productivity: productivityMap,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name)); // Sort employees alphabetically by name

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const filteredEmployees = employeesWithProductivity.filter((employee) =>
    employee.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getImage = (id) =>
    `${import.meta.env.VITE_API_BASE_URL}/api/employees/image/${id}`;
  const getStatusStyle = (status) => {
    switch (status) {
      case "Active":
        return "border-green-600";
      case "Away":
      case "Idle":
      case "Waiting":
        return "border-yellow-400";
      default:
        return "border-none";
    }
  };

  const formatDate = (date) => {
    const options = { month: "short", day: "numeric" };

    // Ensure the date is a valid Date object
    const formattedDate = new Date(date).toLocaleDateString("en-US", options);

    return formattedDate;
  };

  return (
    <>
      {loading ? (
        <>
          <div className="h-full w-full flex justify-center items-center">
            <div className="spinner"></div>
          </div>
        </>
      ) : (
        <>
          <div className="h-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center justify-center space-x-2">
                <Input
                  type="text"
                  placeholder="Search by name"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="p-2 border mb-4"
                />
              </div>
              <div className="flex items-center justify-center space-x-2">
                <DatePicker />
              </div>
            </div>
          </div>
          <div className="grid gap-2 md:grid-cols-1 lg:grid-cols-1 sm:grid-cols-1">
            <Card className="w-full">
              <CardContent className="w-full">
                {/* Wrapper div for enabling horizontal scroll */}
                <div className="overflow-x-auto">
                  <Table className="min-w-full table-auto">
                    {" "}
                    {/* or table-fixed for fixed column widths */}
                    <TableHeader className="w-auto font-medium text-md whitespace-nowrap">
                      <TableRow>
                        <TableHead>Employee</TableHead>
                        {datesColumns.length === 0 ? (
                          <></>
                        ) : (
                          <>
                            {datesColumns
                              .filter((date) => date !== undefined) // Filter out undefined dates
                              .map((date) => (
                                <TableHead
                                  key={date}
                                  className="w-auto font-medium text-md whitespace-nowrap"
                                >
                                  {formatDate(date)}
                                </TableHead> // Dynamically create columns for each date
                              ))}
                          </>
                        )}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredEmployees.length === 0 ? (
                        <TableRowSingle>
                          <TableCell
                            colSpan={
                              datesColumns.filter((date) => date !== undefined)
                                .length + 2
                            }
                          >
                            No data available
                          </TableCell>
                        </TableRowSingle>
                      ) : (
                        filteredEmployees.map((employee) => (
                          <TableRowSingle
                            key={employee.employee_id}
                            // className="h-20"
                          >
                            <TableCell className="w-auto font-medium text-md whitespace-nowrap">
                              <div className="flex space-x-2 max-w-80 ml-4 items-center">
                                <div
                                  className={`avatar ${employee.active_status?.toLowerCase()}`}
                                >
                                  <Avatar
                                    className={`h-10 w-10 border-2 ${getStatusStyle(
                                      employee.active_status
                                    )}`}
                                  >
                                    <AvatarImage
                                      // src={`/images/${row.original.employeeId}.png`}
                                      // src={getImage(employee.id)}
                                      // alt="Avatar"

                                      src={`data:image/png;base64,${employee.user_image}`}
                                      alt="Base64 Image"
                                    />
                                    <AvatarFallback className="font-semi-bold">
                                      {employee.first_name.charAt(0)}{" "}
                                      {/* Display the first letter of first_name */}
                                    </AvatarFallback>
                                  </Avatar>
                                </div>
                                <div className="flex">{`${employee.name}`}</div>
                              </div>
                            </TableCell>

                            {/* Iterate over datesColumns and display the TableCell only if date is not undefined */}
                            {datesColumns
                              .filter((date) => date !== undefined) // Filter out undefined dates here as well
                              .map((date) => (
                                <TableCell
                                  key={`${employee.employee_id}-${date}`}
                                  className={`hover:bg-muted/50 ${CellBgColor(
                                    date,
                                    employee.productivity[date],
                                    { original: { employee } }
                                  )}`}
                                >
                                  <div className="w-auto flex items-center justify-center">
                                    {employee.productivity[date] || "N/A"}{" "}
                                    {/* Show productive duration or N/A */}
                                  </div>
                                </TableCell>
                              ))}
                          </TableRowSingle>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </>
  );
};

export default UtilizationMonthly;

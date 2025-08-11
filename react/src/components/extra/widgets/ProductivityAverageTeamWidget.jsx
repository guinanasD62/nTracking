"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useDashboardContext } from "@/context/DashboardContextProvider";
import { useStateContext } from "@/context/ContextProvider";
import axiosClient from "@/lib/axios-client";
import moment from "moment";
import * as XLSX from "xlsx"; // Import xlsx library

const formatHours = (seconds) => {
  const h = seconds / 3600;
  return h.toFixed(2);
};

// Get weeks for the target month, grouped by Sunday to Saturday
const getMonthWeeks = (monthDate) => {
  const start = moment(monthDate).startOf("month");
  const end = moment(monthDate).endOf("month");
  const ranges = [];

  let current = start.clone();
  let firstSaturday = current.clone().day(6); // Saturday of the first week

  if (firstSaturday.isAfter(end)) {
    firstSaturday = end.clone();
  }

  ranges.push({ from: current.clone(), to: firstSaturday.clone() });

  current = firstSaturday.clone().add(1, "day");

  // Add full Sunday-Saturday weeks until the end of the month
  while (current.isSameOrBefore(end)) {
    const weekStart = current.clone();
    const weekEnd = current.clone().add(6, "days");

    const boundedEnd = weekEnd.isAfter(end) ? end.clone() : weekEnd;
    ranges.push({ from: weekStart, to: boundedEnd });
    current = boundedEnd.clone().add(1, "day");
  }

  return ranges;
};

export default function ProductivityAverageTeamWidget() {
  const { date } = useDashboardContext(); // Use the given date
  const { currentTeam } = useStateContext();
  const [tableData, setTableData] = useState([]);
  const [weeks, setWeeks] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(moment().format("YYYY-MM"));

  const availableMonths = [];
  const currentMonth = moment();
  const startMonth = moment().startOf("year");
  
  for (let m = startMonth; m.isBefore(currentMonth) || m.isSame(currentMonth, 'month'); m.add(1, 'month')) {
    availableMonths.push(m.format("YYYY-MM"));
  }

  const handleMonthChange = (e) => {
    setSelectedMonth(e.target.value);
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!selectedMonth) return;

      const targetDate = moment(selectedMonth, "YYYY-MM");

      const weekSpans = getMonthWeeks(targetDate); // Get weeks for the target month (May)
      setWeeks(weekSpans);

      try {
        setTableData([]);
        const res = await axiosClient.get(`/utilization/monthly/${targetDate.format("YYYY-MM-DD")}`);

        const records = res.data.data;

        const teams = {};

        records.forEach((rec) => {
          const teamId = rec.employee.team.name;

          if (!teams[teamId]) {
            teams[teamId] = {              
              name: `${teamId}`,
              weekly: new Array(weekSpans.length).fill(0),
              weeklyCounts: new Array(weekSpans.length).fill(0), // Track the number of records per week
              total: 0, // Track the total productivity for the month
              details: [] // Employee details for the week (for display only in the browser)
            };
          }

          const weekIndex = weekSpans.findIndex(({ from, to }) => {
            const d = moment(rec.datein);
            return d.isBetween(from, to, undefined, "[]");
          });

          if (weekIndex !== -1) {
            const p = rec.productivity?.productive_duration || 0;
            const n = rec.productivity?.neutral_duration || 0;
            const m = rec.productivity?.meeting_duration || 0;
            const nf = rec.productivity?.nofile_duration || 0;
            const total = p + n + m + nf;

            // Sum up the weekly productivity and count the records
            teams[teamId].weekly[weekIndex] += total;
            teams[teamId].weeklyCounts[weekIndex] += 1;
            teams[teamId].total += total; // Sum up the total for the month

            // Store employee details for the week (to display in accordion)
            teams[teamId].details.push({
              employeeid: `${rec.employee.employee_id}`,
              name: `${rec.employee.first_name} ${rec.employee.last_name}`,
              date: rec.datein,
              productive: formatHours(p),
              neutral: formatHours(n),
              meeting: formatHours(m),
              nofile: formatHours(nf)
            });
          }
        });

        // Calculate the monthly average for each team
        const teamSummary = Object.values(teams).map((team) => {
          // Calculate weekly averages for each week
          const weeklyAverages = team.weekly.map((total, idx) => {
            return team.weeklyCounts[idx] > 0
              ? total / team.weeklyCounts[idx] // Calculate weekly average
              : 0;
          });

          // Calculate the monthly average: average of weekly averages
          const validWeeks = weeklyAverages.filter((avg) => avg > 0).length;
          const monthlyAverage =
            validWeeks > 0 ? weeklyAverages.reduce((sum, avg) => sum + avg, 0) / validWeeks : 0;

          return { ...team, weeklyAverages, monthlyAverage };
        });

        setTableData(teamSummary);
      } catch (e) {
        console.error("Error fetching data:", e);
      }
    };

    fetchData();
  }, [date, selectedMonth]);

  const handleExport = () => {
    // Create worksheet data (without accordion details)
    const wsData = [
      ["Team", ...weeks.map((w) => `${w.from.format("MMM D")} - ${w.to.format("D")}`), "Monthly Average"],
      ...tableData.map((row) => [
        row.name,
        ...row.weeklyAverages.map((avg) => (avg ? formatHours(avg) : "-")),
        formatHours(row.monthlyAverage)
      ]),
    ];

    // Create a worksheet
    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // Create a workbook and append the worksheet
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Productivity");

    // Export to Excel
    XLSX.writeFile(wb, "productivity_summary_report.xlsx");
  };

  const handleExportDetails = () => {
    const allDates = [];

    // Gather all unique dates
    tableData.forEach(team => {
      team.details.forEach(rec => {
        const date = moment(rec.date).format("M/D/YYYY");
        if (!allDates.includes(date)) allDates.push(date);
      });
    });

    allDates.sort((a, b) => new Date(a) - new Date(b)); // sort ascending

    const headerRow = ["EmployeeId", "Firstname", "Lastname", "Team", ...allDates];

    const rows = [];

    const employeeMap = {};

    // Build a map of employee to date-based productivity (sum of durations)
    tableData.forEach((team) => {
      team.details.forEach((rec) => {
        const dateKey = moment(rec.date).format("M/D/YYYY");
        const fullName = rec.name;
        const [first, ...lastParts] = fullName.split(" ");
        const last = lastParts.join(" ");
        const empKey = `${fullName}|${team.name}`;

        if (!employeeMap[empKey]) {
          employeeMap[empKey] = {
            EmployeeId: rec.employeeid,
            Firstname: first,
            Lastname: last,
            Team: team.name,
            Dates: {}
          };
        }

        // Sum durations for the day
        const totalSeconds = (
          parseFloat(rec.productive) +
          parseFloat(rec.neutral) +
          parseFloat(rec.meeting) +
          parseFloat(rec.nofile)
        ) * 3600;

        const time = new Date(null);
        time.setSeconds(totalSeconds);
        const formatted = time.toISOString().substr(11, 8);

        employeeMap[empKey].Dates[dateKey] = formatted;
      });
    });

    Object.entries(employeeMap).forEach(([key, data]) => {
      const row = [
        data.EmployeeId,
        data.Firstname,
        data.Lastname,
        data.Team,
        ...allDates.map((d) => data.Dates[d] || "0:00:00"),
      ];
      rows.push(row);
    });

    const ws = XLSX.utils.aoa_to_sheet([headerRow, ...rows]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Detailed Per Day");
    XLSX.writeFile(wb, "productivity_details_report.xlsx");
  };

  return (
    <Card>
      <CardContent className="overflow-auto p-4">
        <div className="mb-4 flex justify-between items-center">          
          <button 
            onClick={handleExport} 
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            Export Summary to Excel
          </button>
          <button
              onClick={handleExportDetails}
              className="px-4 py-2 bg-green-600 text-white rounded"
          >
            Export Details to Excel
          </button>
          
          <div className="flex items-center">            
            <select
              id="month-select"
              value={selectedMonth}
              onChange={handleMonthChange}
              className="border p-2 rounded"
            >
              {availableMonths.map((month) => (
                <option key={month} value={month}>
                  {moment(month).format("MMMM")}
                </option>
              ))}
            </select>
          </div>
        </div>
        <table className="table-auto w-full border text-sm">
          <thead>
            <tr className="bg-muted text-left">
              <th className="p-2 border">Team</th>
              {weeks.map((w, i) => (
                <th key={i} className="p-2 border whitespace-nowrap">
                  {w.from.format("MMM D")} - {w.to.format("D")}
                </th>
              ))}
              <th className="p-2 border">Average</th>
            </tr>
          </thead>
          <tbody>
            {tableData.map((row, idx) => (
              <tr key={idx}>
                <td className="p-2 border whitespace-nowrap">
                  <details className="cursor-pointer">
                    <summary className="font-semibold">{row.name}</summary>

                    {/* Weekly Details - Clicked to reveal per week */}
                    <div className="pl-4">
                      {row.weeklyAverages.map((avg, weekIdx) => (
                        <details key={weekIdx} className="cursor-pointer">
                          <summary className="font-medium">
                            Week {weekIdx + 1} ({weeks[weekIdx].from.format("MMM D")} - {weeks[weekIdx].to.format("D")})
                          </summary>
                          <div className="pl-4">
                            {/* Display the employee details for the selected week in a table */}
                            <table className="table-auto w-full border text-sm mb-4">
                              <thead>
                                <tr className="bg-gray-100">
                                  <th className="p-2 border">ID</th>
                                  <th className="p-2 border">Employee</th>
                                  <th className="p-2 border">Date</th>
                                  <th className="p-2 border">Productive (hrs)</th>
                                  <th className="p-2 border">Neutral (hrs)</th>
                                  <th className="p-2 border">Meeting/Nofile (hrs)</th>
                                </tr>
                              </thead>
                              <tbody>
                                {row.details
                                  .filter((rec) => {
                                    const d = moment(rec.date);
                                    const weekStart = weeks[weekIdx].from;
                                    const weekEnd = weeks[weekIdx].to;
                                    return d.isBetween(weekStart, weekEnd, undefined, "[]");
                                  })
                                  .map((rec, detailIdx) => (
                                    <tr key={detailIdx}>
                                      <td className="p-2 border">{rec.employeeid}</td>
                                      <td className="p-2 border">{rec.name}</td>
                                      <td className="p-2 border">{moment(rec.date).format("M/D")}</td>
                                      <td className="p-2 border text-right">{rec.productive}</td>
                                      <td className="p-2 border text-right">{rec.neutral}</td>
                                      <td className="p-2 border text-right">{parseFloat(rec.meeting) + parseFloat(rec.nofile)}</td>
                                    </tr>
                                  ))}
                              </tbody>
                            </table>
                          </div>
                        </details>
                      ))}
                    </div>
                  </details>
                </td>
                {row.weeklyAverages.map((avg, i) => (
                  <td key={i} className="p-2 border text-right">
                    <span>{avg ? formatHours(avg) : "-"}</span>
                  </td>
                ))}
                <td className="p-2 border text-right font-semibold">
                  {formatHours(row.monthlyAverage)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

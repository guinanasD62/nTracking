"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useDashboardContext } from "@/context/DashboardContextProvider";
import { useStateContext } from "@/context/ContextProvider";
import axiosClient from "@/lib/axios-client";
import moment from "moment";
import { Tooltip } from "@mui/material"; // Tooltip library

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

  // First week: May 1 to first Saturday
  ranges.push({ from: current.clone(), to: firstSaturday.clone() });

  current = firstSaturday.clone().add(1, "day");

  // Add full Sunday-Saturday weeks until end of month
  while (current.isSameOrBefore(end)) {
    const weekStart = current.clone();
    const weekEnd = current.clone().add(6, "days");

    // Clip to end of month
    const boundedEnd = weekEnd.isAfter(end) ? end.clone() : weekEnd;
	 

    ranges.push({ from: weekStart, to: boundedEnd });
    current = boundedEnd.clone().add(1, "day");
  }

  return ranges;
};

export default function ProductivityAverageWidget() {
  const { date } = useDashboardContext(); // Use the given date
  const { currentTeam } = useStateContext();
  const [tableData, setTableData] = useState([]);
  const [weeks, setWeeks] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!currentTeam || !date) return;

      const targetDate = moment(date); // Use the given date (e.g., May 19, 2025)

      const weekSpans = getMonthWeeks(targetDate); // Get weeks for the target month (May)
      setWeeks(weekSpans);

      try {
        setTableData([]);
        const res = await axiosClient.get(`/utilization/monthly/${targetDate.format("YYYY-MM-DD")}/${currentTeam}`);

        const employees = res.data.employees;
        const records = res.data.data;

        const summary = employees.map((emp) => {
          const empRecords = records.filter((r) => +r.userid === +emp.id);

          const weekly = weekSpans.map(({ from, to }) => {
            // Filter records for this week
            const weekRecords = empRecords.filter((rec) => {
              const d = moment(rec.datein);
              return d.isBetween(from, to, undefined, "[]");
            });

            // If we have records for this week, calculate the average productivity for this week
            if (weekRecords.length > 0) {
              const total = weekRecords.reduce((acc, rec) => {
                const p = rec.productivity?.productive_duration || 0;
                const n = rec.productivity?.neutral_duration || 0;
                const m = rec.productivity?.meeting_duration || 0;
                const nf = rec.productivity?.nofile_duration || 0;
                acc += p + n + m + nf;
                return acc;
              }, 0);
              // Return the average productivity for this week
              return total / weekRecords.length; // Average per day in this week
            }
            return 0; // If no data for the week, return 0
          });

          // Calculate the overall average for the employee
          const validWeeks = weekly.filter((avg) => avg > 0).length;
          const totalAverage = weekly.reduce((a, b) => a + b, 0);
          const avg = validWeeks > 0 ? totalAverage / validWeeks : 0;

          return {
            name: `${emp.last_name}, ${emp.first_name}`,
            weekly,
            avg,
            details: empRecords || [], // Ensure details is an array (fallback to empty array)
          };
        });

        setTableData(summary);
      } catch (e) {
        console.error("Error fetching data:", e);
      }
    };

    fetchData();
  }, [date, currentTeam]);

  return (
    <Card>
      <CardContent className="overflow-auto p-4">
        <table className="table-auto w-full border text-sm">
          <thead>
            <tr className="bg-muted text-left">
              <th className="p-2 border">Employee</th>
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
                <td className="p-2 border whitespace-nowrap">{row.name}</td>
                {row.weekly.map((sec, i) => (
                  <td key={i} className="p-2 border text-right">
                    <Tooltip
                      title={
                        row.details && row.details.length > 0
                          ? row.details
                              .filter((rec) => {
                                const d = moment(rec.datein);
                                const weekStart = weeks[i].from;
                                const weekEnd = weeks[i].to;
                                return d.isBetween(weekStart, weekEnd, undefined, "[]");
                              })
                              .map((rec) => {
                                const p = rec.productivity?.productive_duration || 0;                                 
                                const n = rec.productivity?.neutral_duration || 0;
                                const m = rec.productivity?.meeting_duration || 0;
                                const nf = rec.productivity?.nofile_duration || 0;
                                return `${moment(rec.datein).format("M/D")} - Productive: ${formatHours(p)}, Neutral: ${formatHours(n)}, Meeting/Nofile: ${formatHours(m + nf)}`; 
                              })
                              .join("\n")
                          : "No data"
                      }
                    >
                      <span>{sec ? formatHours(sec) : "-"}</span>
                    </Tooltip>
                  </td>
                ))}
                <td className="p-2 border text-right font-semibold">
                  {formatHours(row.avg)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

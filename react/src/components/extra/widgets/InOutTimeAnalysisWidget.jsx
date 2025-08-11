"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useDashboardContext } from "@/context/DashboardContextProvider";
import { useStateContext } from "@/context/ContextProvider";
import axiosClient from "@/lib/axios-client";
import moment from "moment";
import { secondsToHuman } from "@/lib/timehash";
import LoadingOverlay from "react-loading-overlay-ts";

const InOutTimeAnalysisWidget = () => {
  const { date } = useDashboardContext();
  const { currentTeam } = useStateContext();
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const fetchLogs = async () => {
      if (!currentTeam || !date) return;
      setLoading(true);

      try {
        const res = await axiosClient.get(
          `/dashboard/workhrs/${moment(date).format("YYYY-MM-DD")}/${currentTeam}`
        );
        const data = res.data.data || [];

        const transformed = data.map((item) => {
          const inTime = moment(item.timein, "HH:mm:ss");
          const outTime = item.timeout
            ? moment(item.timeout, "HH:mm:ss")
            : null;          
          const actual = outTime
            ? outTime.diff(inTime, "seconds")
            : moment(item.datein).isSame(moment(), "day")
              ? moment().diff(inTime, "seconds")
              : 0;

          return {
            name: `${item.employee.first_name} ${item.employee.last_name}`,
            inTime: inTime.format("hh:mm A"),
            outTime: outTime ? outTime.format("hh:mm A") : "-",
            actualTime: secondsToHuman(actual),
            missingTime: item.missingHours || "-",
            burnoutTime: item.extendedHours || "-",
          };
        });

        setLogs(transformed);
      } catch (error) {
        console.error("Error loading In-Out data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [date, currentTeam]);

  return (
    <Card>
      <CardContent>
        <LoadingOverlay active={loading} spinner text="Loading in/out data...">          
          <div className="overflow-x-auto text-sm">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Name</th>
                  <th className="text-left py-2">In Time</th>
                  <th className="text-left py-2">Out Time</th>
                  <th className="text-left py-2">Actual Time</th>
                  <th className="text-left py-2">Missing Time</th>
                  <th className="text-left py-2">Burnout Time</th>
                </tr>
              </thead>
              <tbody>
                {logs.length ? (
                  logs.map((log, i) => (
                    <tr key={i} className="border-t">
                      <td className="py-1">{log.name}</td>
                      <td>{log.inTime}</td>
                      <td>{log.outTime}</td>
                      <td>{log.actualTime}</td>
                      <td>{log.missingTime}</td>
                      <td>{log.burnoutTime}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-3 text-center text-muted-foreground">
                      No records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </LoadingOverlay>
      </CardContent>
    </Card>
  );
};

export default InOutTimeAnalysisWidget;

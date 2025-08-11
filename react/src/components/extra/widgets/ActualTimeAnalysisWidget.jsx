"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useDashboardContext } from "@/context/DashboardContextProvider";
import { useStateContext } from "@/context/ContextProvider";
import axiosClient from "@/lib/axios-client";
import moment from "moment";
import LoadingOverlay from "react-loading-overlay-ts";

const formatTime = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${h}h ${m}m ${s}s`;
};

export default function ActualTimeAnalysisWidget({ appData, employees: allEmployees = [] }) {
  const employees = allEmployees?.data || allEmployees || [];
  const { date } = useDashboardContext();
  const { currentTeam } = useStateContext();
  const [loading, setLoading] = useState(true);
  const [highest, setHighest] = useState([]);
  const [lowest, setLowest] = useState([]);

useEffect(() => {
  const fetchData = () => {
    setLoading(true);
    try {
      const base = appData?.data || {}; // supports data.productive, etc.
      const allTasks = [
        ...(base.productive || []),
        ...(base.unproductive || []),
        ...(base.neutral || []),
        ...(base.nf || []),
      ];

      const summaries = employees.map((user) => {
        const userApps = allTasks.filter((a) => String(a.userid) === String(user.id));

        const productive = userApps
          .filter((a) => a.categoryteam?.is_productive === 1)
          .reduce((sum, a) => sum + (a.duration || 0), 0);
        const unproductive = userApps
          .filter((a) => a.categoryteam?.is_productive === 0)
          .reduce((sum, a) => sum + (a.duration || 0), 0);
        const neutral = userApps
          .filter((a) => a.categoryteam?.is_productive === 2)
          .reduce((sum, a) => sum + (a.duration || 0), 0);

        const actual = productive + unproductive + neutral;

        return {
          id: user.id,
          name: `${user.first_name} ${user.last_name}`,
          productive,
          unproductive,
          neutral,
          actual,
        };
      });

      const sortedHigh = summaries.filter((s) => s.actual > 28800)
        .sort((a, b) => b.actual - a.actual);
      const sortedLow = summaries.filter((s) => s.actual < 28800)
        .sort((a, b) => b.actual - a.actual);

      setHighest(sortedHigh);
      setLowest(sortedLow);
    } catch (error) {
      console.error("Error loading data: ", error);
    } finally {
      setLoading(false);
    }
  };

  if (currentTeam) fetchData();
}, [currentTeam, date, appData]);


  return (
    <Card>
      <CardContent>
        <LoadingOverlay active={loading} spinner text="Loading actual time...">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-semibold mb-2">
                Members ranked by High Actual Time [{highest.length}]
              </h4>
              {highest.map((emp, index) => (
                <div key={emp.id} className="flex justify-between py-1 border-b">
                  <span>
                    {index + 1}. {emp.name}
                  </span>
                  <span>{formatTime(emp.actual)}</span>
                </div>
              ))}
            </div>

            <div>
              <h4 className="font-semibold mb-2">Members ranked by Low Actual Time</h4>
              {lowest.length ? (
                lowest.map((emp) => (
                  <div key={emp.id} className="flex justify-between py-1 border-b">
                    <span>{emp.name}</span>
                    <span>{formatTime(emp.actual)}</span>
                  </div>
                ))
              ) : (
                <div className="text-muted-foreground">No Member</div>
              )}
            </div>
          </div>
        </LoadingOverlay>
      </CardContent>
    </Card>
  );
}

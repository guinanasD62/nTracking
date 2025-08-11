import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CalendarIcon } from "lucide-react";
import axiosClient from "@/lib/axios-client";
import { useDashboardContext } from "@/context/DashboardContextProvider";
import { useStateContext } from "@/context/ContextProvider";
import moment from "moment";

const formatTime = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h || m) return `${h}h ${m}m`;
  return `${s}s`;
};

const getInitials = (name) =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("");

const ProductivityCard = ({ user, date, summary }) => {
  const utilizationPercent = summary.actual
    ? Math.round((summary.productive / summary.actual) * 100)
    : 0;

  return (
    <Card className="w-full">
      <CardContent className="space-y-4">
        <div className="flex justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-pink-300">{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <div className="text-sm font-medium">{user.name}</div>
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                <CalendarIcon className="w-3.5 h-3.5" /> {moment(date).format("DD.MM.YYYY")}
              </div>
            </div>

            <div className="flex ml-6 gap-6 text-sm">
              <div>
                <span className="text-muted-foreground text-xs block">Actual Time</span>
                <span className="font-medium text-sm">{formatTime(summary.actual)}</span>
              </div>
              <div>
                <span className="text-muted-foreground text-xs block">Productive Time</span>
                <span className="font-medium text-sm">{formatTime(summary.productive)}</span>
              </div>
              <div>
                <span className="text-muted-foreground text-xs block">Unproductive Time</span>
                <span className="font-medium text-sm">{formatTime(summary.unproductive)}</span>
              </div>
              <div>
                <span className="text-muted-foreground text-xs block">Neutral Time</span>
                <span className="font-medium text-sm">{formatTime(summary.neutral)}</span>
              </div>
            </div>
          </div>

          <div className="relative h-5 rounded bg-yellow-100 w-[400px] ml-auto">
            <div
              className="absolute top-0 left-0 h-full rounded bg-yellow-400 text-center text-xs font-medium leading-5"
              style={{ width: `${utilizationPercent}%` }}
            >
              {utilizationPercent}%
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default function ProductivityAnalysisWidget({ appData, employees: allEmployees = [] }) {
  const employees = Array.isArray(allEmployees?.data) ? allEmployees.data : [];
  const { currentTeam } = useStateContext();
  const { date } = useDashboardContext();

  const [employeeSummaries, setEmployeeSummaries] = useState([]);

  useEffect(() => {
    if (!currentTeam) return;

    const fetchData = () => {
      setEmployeeSummaries([]);
      if (!appData?.data || !allEmployees?.data) return;

      const entries = [
        ...(appData.data?.productive || []),
        ...(appData.data?.unproductive || []),
        ...(appData.data?.neutral || []),
      ];

      const grouped = {};
      entries.forEach((entry) => {
        const uid = entry.userid;
        if (!grouped[uid]) grouped[uid] = [];
        grouped[uid].push(entry);
      });

      const result = employees.map((emp) => {
        const userApps = grouped[emp.id] || [];

        const summary = {
          productive: 0,
          unproductive: 0,
          neutral: 0,
          nofile: 0,
        };

        userApps.forEach((entry) => {
          if (!entry.categoryteam) return;
          const status = entry.categoryteam.is_productive;
          if (status === 1) summary.productive += entry.duration || 0;
          else if (status === 0) summary.unproductive += entry.duration || 0;
          else if (status === 2) summary.neutral += entry.duration || 0;
        });

        const actual = summary.productive + summary.unproductive + summary.neutral + summary.nofile;

        return {
          id: emp.id,
          name: `${emp.first_name} ${emp.last_name}`,
          summary: {
            ...summary,
            actual,
            neutral: summary.neutral + summary.nofile,
          },
        };
      });

      setEmployeeSummaries(result);
    };

    fetchData();
  }, [currentTeam, date, appData?.data]);

  return (
    <div className="space-y-6">
      {employeeSummaries.map((emp) => (
        <ProductivityCard key={emp.id} user={{ name: emp.name }} date={date} summary={emp.summary} />
      ))}
    </div>
  );
}

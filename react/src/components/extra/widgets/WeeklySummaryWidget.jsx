import React, { useEffect, useState } from "react";
import LoadingOverlay from "react-loading-overlay-ts";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import axiosClient from "@/lib/axios-client";
import { useDashboardContext } from "@/context/DashboardContextProvider";
import { useStateContext } from "@/context/ContextProvider";
import moment from "moment";

const WeeklySummaryWidget = () => {
  const { date } = useDashboardContext();
  const { currentTeam } = useStateContext();
  const [empId, setEmpId] = useState("all");
  const [employees, setEmployees] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [loading, setLoading] = useState(false);

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
  };

  useEffect(() => {
    axiosClient
      .get(`/employees/team/status/${currentTeam}`)
      .then(({ data }) => setEmployees(data.data || []))
      .catch((err) => console.log(err));
  }, [currentTeam]);

  const handleEmployeeChange = (id) => {
    setEmpId(id);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get(`/tracking/apps/employeesdatawcatmweekly`, {
        params: {
          teamid: currentTeam,
          start_date: moment(date).startOf("week").format("YYYY-MM-DD"),
          end_date: moment(date).endOf("week").format("YYYY-MM-DD"),
        },
      });

      const dailyTotals = {}; // { "Mon": seconds }

      Object.entries(data.data || {}).forEach(([dateKey, users]) => {
        const dayLabel = moment(dateKey).format("ddd");
        if (!dailyTotals[dayLabel]) dailyTotals[dayLabel] = 0;

        Object.entries(users || {}).forEach(([uid, entries]) => {
          if (empId === "all" || String(uid) === String(empId)) {
            (entries || {}).forEach((entry) => {
              dailyTotals[dayLabel] += entry.duration || 0;
            });
          }
        });
      });

      const orderedDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const summary = orderedDays.map((day) => ({
        day,
        duration: dailyTotals[day] || 0,
      }));

      setWeeklyData(summary);
    } catch (e) {
      console.error("Weekly Summary fetch failed:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (date && currentTeam) {
      fetchData();
    }
  }, [date, currentTeam, empId]);

  const total = weeklyData.reduce((sum, d) => sum + d.duration, 0);
  const maxDuration = Math.max(...weeklyData.map(d => d.duration || 0)) || 1;

  return (
    <div className="w-full px-4 py-3">
      <div className="flex justify-end mb-3">
        <Select onValueChange={handleEmployeeChange} defaultValue="all">
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Members" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Members</SelectItem>
            {employees.map((m) => (
              <SelectItem key={m.id} value={m.id.toString()}>
                {`${m.first_name} ${m.last_name}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <LoadingOverlay active={loading} spinner text="Loading graph...">
        <div className="bg-white rounded shadow p-4">      
          <div className="flex justify-between items-center mb-4">
            <div>          
              <p className="text-sm text-gray-500">
                {moment(date).startOf("week").format("D - ")} {moment(date).endOf("week").format("D MMM")}
              </p>          
            </div>
            <div className="text-right">
              <p className="text-lg font-bold">{formatTime(total)} <span className="text-gray-400 text-sm">Actual time spent in a week</span></p>
            </div>
          </div>

          <div className="grid grid-cols-7 text-center gap-2">
          
              {weeklyData.map(({ day, duration }) => (
                <div key={day} className="flex flex-col items-center justify-end">
                  <div className="w-4 bg-gradient-to-t from-orange-500 to-orange-300" style={{ height: `${(duration / maxDuration) * 120}px` }} />
                  <span className="text-xs font-medium mt-1">{day}</span>
                  <span className="text-xs text-gray-500">{formatTime(duration)}</span>
                </div>
              ))}        
          </div>
        </div>
      </LoadingOverlay>
    </div>
  );
};

export default WeeklySummaryWidget;

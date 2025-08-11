import moment from "moment";
import React, { useEffect, useState } from "react";
import { Skeleton } from "../../../components/ui/skeleton";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import axiosClient from "../../../lib/axios-client";
import { useStateContext } from "../../../context/ContextProvider";
import { useDashboardContext } from "../../../context/DashboardContextProvider";

export default function SummaryWidget() {
  const { currentTeam } = useStateContext();
  const [empId, setEmpId] = useState("all");
  const [employees, setEmployees] = useState([]);
  const { date } = useDashboardContext();
  const [summary, setSummary] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    axiosClient
      .get(`/employees/team/status/${currentTeam}`)
      .then(({ data }) => setEmployees(data.data || []))
      .catch((err) => console.log(err));
  }, [currentTeam]);

  const handleEmployeeChange = (id) => {
    setEmpId(id);
  };

  useEffect(() => {    
    const fetchData = async () => {      
      setIsLoading(true);
      try {
        const { data } = await axiosClient.get(`/tracking/apps/employeesdatawcatmweekly`, {
          params: {
            teamid: currentTeam,
            start_date: moment(date).format("YYYY-MM-DD"),
            end_date: moment(date).format("YYYY-MM-DD"),
          },
        });

        const base = data.data || {}; // Format: { date: { userId: [tasks...] } }
        const baseStandBy = data.standbylists || {}
        const allTasks = [];
        const allApprovals = [];

        Object.entries(base).forEach(([dateKey, userMap]) => {
          Object.entries(userMap).forEach(([uid, tasks]) => {
            if (empId === "all" || String(empId) === String(uid)) {
              allTasks.push(...tasks);
            }
          });
        });

        Object.entries(baseStandBy).forEach(([dateKey, userMap]) => {
          Object.entries(userMap).forEach(([uid, approvals]) => {
            if (empId === "all" || String(empId) === String(uid)) {
              allApprovals.push(...approvals);
            }
          });
        });

        const total = {
          present: new Set(allTasks.map((a) => a.userid)).size,
          actual: 0,
          productive: 0,
          unproductive: 0,
          neutral: 0,
          idle: 0,
          uniqueApps: new Set(),
          uniqueWebsites: new Set(),
        };

        const groupedByUser = {};
        const groupedByUserApproval = {};
        const startTimes = [];
        const endTimes = [];        

        allTasks.forEach((task) => {
          const uid = task.userid;
          if (!groupedByUser[uid]) groupedByUser[uid] = [];
          groupedByUser[uid].push(task);

          const duration = task.duration || 0;
          const type = task.categoryteam?.is_productive;
          total.actual += duration;
          if (type === 1) total.productive += duration;
          else if (type === 0) total.unproductive += duration;
          else if (type === 2) total.neutral += duration;

          if (task.description) {
            total.uniqueApps.add(task.categoryteam.name);
            if (["Google Chrome", "Mozilla Firefox", "Brave Browser", "Microsoft Edge"].includes(task.categoryteam?.header_name)) {
              total.uniqueWebsites.add(task.description);
            }
          }
        });

        allApprovals.forEach((approval) => {
          const uid = approval.userid;
          if (!groupedByUserApproval[uid]) groupedByUserApproval[uid] = [];
          groupedByUserApproval[uid].push(approval);          
        });

        let totalMissing = 0;
        let usersWithMissing = 0;

        Object.entries(groupedByUser).forEach(([userId, tasks]) => {
          let productive = 0, unproductive = 0, neutral = 0, nf = 0, om = 0;
          let earliest = null;
          let latest = null;

          tasks.forEach((task) => {
            const start = moment(`${task.date} ${task.time}`, "YYYY-MM-DD HH:mm:ss");
            const end = task.end_time
              ? moment(`${task.date} ${task.end_time}`, "YYYY-MM-DD HH:mm:ss")
              : start.clone();

            if (!earliest || start.isBefore(earliest)) earliest = start;
            if (!latest || end.isAfter(latest)) latest = end;

            const duration = task.duration || 0;
            const cat = task.categoryteam?.is_productive;

            if (cat === 1) productive += duration;
            else if (cat === 0) unproductive += duration;
            else if (cat === 2) neutral += duration;

            //if (task.is_nofile) nf += duration;
            //if (task.is_offmeeting) om += duration;

          });

          if (earliest) startTimes.push(earliest.clone().startOf("minute"));
          if (latest) endTimes.push(latest.clone().startOf("minute"));

          const totalSeconds = earliest && latest ? moment.duration(latest.diff(earliest)).asSeconds() : 0;
          const tracked = productive + unproductive + neutral + nf + om;
          const idle = Math.max(totalSeconds - tracked, 0);

          total.idle += idle;

          const approvalDur = (groupedByUserApproval[userId] || []).reduce((sum, a) => {
            return sum + (["NF", "OM"].includes(a.description) ? (a.duration || 0) : 0);
          }, 0);

          const totalProductiveSecs = productive + approvalDur;
          const missingSecs = Math.max(28800 - totalProductiveSecs, 0);

          totalMissing += missingSecs;
          if (missingSecs > 0) usersWithMissing += 1;
        });
        
        const avgMissing = usersWithMissing ? Math.floor(totalMissing / usersWithMissing) : 0;

        const toHMS = (sec) => {
          const h = Math.floor(sec / 3600);
          const m = Math.floor((sec % 3600) / 60);
          return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
        };

        const toPercent = (val, base) => (base ? `${((val / base) * 100).toFixed(2)}%` : "0%");

        const averageTime = (times) => {
          if (!times.length) return null;
          const avgSec = Math.floor(
            times.reduce((sum, t) => sum + (t.hours() * 3600 + t.minutes() * 60), 0) / times.length
          );
          const h = Math.floor(avgSec / 3600);
          const m = Math.floor((avgSec % 3600) / 60);
          return moment().startOf("day").add(h, "hours").add(m, "minutes").format("hh:mm A");
        };        

        setSummary({
          present: total.present,
          actualHrs: toHMS(total.actual),
          productiveHrs: toHMS(total.productive),
          unproductiveHrs: toHMS(total.unproductive),
          neutralHrs: toHMS(total.neutral),
          idleHrs: toHMS(total.idle),
          missingHrs: toHMS(totalMissing),
          totalHrs: toHMS(total.actual + total.idle),
          avgActual: toHMS(total.actual / (total.present || 1)),
          avgIdle: toHMS(total.idle / (total.present || 1)),
          avgMissing: toHMS(avgMissing),
          avgStart: averageTime(startTimes),
          avgEnd: averageTime(endTimes),
          actualEfficiency: toPercent(total.productive, total.actual),
          taskEfficiency: toPercent(total.productive + total.unproductive + total.neutral, total.actual),
          productiveEfficiency: toPercent(total.productive, total.actual + total.idle),
          websitesVisited: total.uniqueWebsites.size,
          appsVisited: total.uniqueApps.size,
        });
      } catch (e) {
        console.error("Error loading team data", e);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [currentTeam, date, empId]);

  const metrics = [
    { title: "Total Active Members", value: summary.present, border: "border-green-300" },
    { title: "Actual Time", value: summary.actualHrs, border: "border-blue-300" },
    { title: "Productive Time", value: summary.productiveHrs, border: "border-orange-300" },
    { title: "Unproductive Time", value: summary.unproductiveHrs, border: "border-red-400" },
    { title: "Neutral Time", value: summary.neutralHrs, border: "border-purple-300" },
    { title: "Missing Time", value: summary.missingHrs, border: "border-pink-300" },
    { title: "Total Time", value: summary.totalHrs, border: "border-green-400" },
    { title: "Idle Time", value: summary.idleHrs, border: "border-blue-300" },
    { title: "Avg Actual Time", value: summary.avgActual, border: "border-orange-300" },
    { title: "Avg Idle Time", value: summary.avgIdle, border: "border-purple-300" },
    { title: "Avg Missing Time", value: summary.avgMissing, border: "border-yellow-400" },
    { title: "Avg Start Time", value: summary.avgStart, border: "border-gray-300" },
    { title: "Avg End Time", value: summary.avgEnd, border: "border-pink-300" },
    { title: "Actual Time Efficiency", value: summary.actualEfficiency, border: "border-teal-400" },
    { title: "Task Time Efficiency", value: summary.taskEfficiency, border: "border-violet-700" },
    { title: "Productive Time Efficiency", value: summary.productiveEfficiency, border: "border-purple-700" },
    { title: "Websites Visited", value: summary.websitesVisited, border: "border-purple-800" },
    { title: "Apps Visited", value: summary.appsVisited, border: "border-indigo-800" },
  ];

  return (
    <div style={{ width: "100%", padding: "1rem" }}>
      <div
          style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "1rem", marginBottom: "1rem" }}
        >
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
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">      
        {metrics.map((item) => (
          <div key={item.title} className={`p-4 border rounded shadow-sm ${item.border}`}>
            <p className="text-sm text-gray-500">{item.title}</p>
            <div className="text-xl font-semibold">
              {!isLoading ? item.value : <Skeleton className="w-[140px] h-[32px] bg-slate-200" />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

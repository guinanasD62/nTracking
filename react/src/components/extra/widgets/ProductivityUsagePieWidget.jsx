import React, { useEffect, useRef, useState } from "react";
import Chart from "chart.js/auto";
import axiosClient from "../../../lib/axios-client";
import moment from "moment";
import { useDashboardContext } from "../../../context/DashboardContextProvider";
import { useStateContext } from "../../../context/ContextProvider";
import LoadingOverlay from "react-loading-overlay-ts";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

const ProductivityUsagePieWidget = ({ appData, employees: allEmployees = [] }) => {
  const employees = Array.isArray(allEmployees?.data) ? allEmployees.data : [];
  const chartRef = useRef(null);
  const chartInstanceRef = useRef(null);

  const { date } = useDashboardContext();
  const { currentTeam } = useStateContext();
  const [empId, setEmpId] = useState("all");  
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);

  const handleEmployeeChange = (id) => setEmpId(id);

  useEffect(() => {
    const fetchData = () => {
      if (!appData?.data || !allEmployees?.data) return;
      try {
        const appGroups = appData.data || {};
        const allApps = [...(appGroups.productive || []), ...(appGroups.unproductive || []), ...(appGroups.neutral || [])];

        const filtered = allApps.filter(
          (entry) => empId === "all" || String(entry.userid) === String(empId)
        );

        const totals = {
          "Idle Time": 0,
          "Neutral Time": 0,
          "Unproductive Time": 0,
          "Productive Time": 0,
        };

        filtered.forEach((entry) => {
          const type = entry.categoryteam?.is_productive;
          const duration = (entry.duration || 0) / 3600;
          if (type === 0) totals["Unproductive Time"] += duration;
          else if (type === 1) totals["Productive Time"] += duration;
          else if (type === 2) totals["Neutral Time"] += duration;
        });

        // Estimate idle by user if needed
        const byUser = {};
        filtered.forEach((entry) => {
          const uid = entry.userid;
          if (!byUser[uid]) byUser[uid] = [];
          byUser[uid].push(entry);
        });

        for (const id in byUser) {
          const apps = byUser[id];
          const start = apps.reduce(
            (min, a) => (a.time < min ? a.time : min),
            "23:59:59"
          );
          const end = apps.reduce(
            (max, a) => (a.end_time > max ? a.end_time : max),
            "00:00:00"
          );
          const activeSec = apps.reduce((sum, a) => sum + a.duration, 0);
          const span = moment(end, "HH:mm:ss").diff(moment(start, "HH:mm:ss"), 'seconds');
          const idleSec = span > 0 ? Math.max(span - activeSec, 0) : 0;
          totals["Idle Time"] += idleSec / 3600;
        }

        setSummary(totals);
      } catch (error) {
        console.error("Pie chart API fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentTeam, date, empId, appData]);

  useEffect(() => {
    if (!summary) return;
    if (chartInstanceRef.current) chartInstanceRef.current.destroy();

    const ctx = chartRef.current.getContext("2d");

    chartInstanceRef.current = new Chart(ctx, {
      type: "pie",
      data: {
        labels: Object.keys(summary),
        datasets: [
          {
            data: Object.values(summary),
            backgroundColor: [
              "#b3d9ff",
              "#c2bfff",
              "#ff6633",
              "#ffcc99",
            ],
            borderColor: "#fff",
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: "bottom" },
          title: {
            display: true,
            text: "Productivity Usage (Pie)",
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                const val = ctx.raw;
                const pct = ((val / total) * 100).toFixed(1);
                return `${ctx.label}: ${val.toFixed(2)} hrs (${pct}%)`;
              },
            },
          },
        },
      },
    });
  }, [summary]);

  return (
    <div style={{ padding: "1rem", backgroundColor: "#fff", borderRadius: "1rem" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          gap: "1rem",
          marginBottom: "1rem",
        }}
      >
        <Select onValueChange={handleEmployeeChange} defaultValue="all">
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Members" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Members</SelectItem>
            {employees.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {`${m.first_name} ${m.last_name}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <LoadingOverlay active={loading} spinner text="Loading pie chart...">
        <div style={{ width: "100%", maxWidth: 400, margin: "0 auto" }}>
          <canvas ref={chartRef}></canvas>
        </div>
      </LoadingOverlay>
    </div>
  );
};

export default ProductivityUsagePieWidget;
